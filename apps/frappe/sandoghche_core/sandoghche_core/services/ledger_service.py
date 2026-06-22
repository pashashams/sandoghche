# Copyright (c) 2026, Sandoghche
# P2 ledger_service — the ONLY write point for the two immutable ledgers
# (I-1/I-7/I-13). No buy/sell/withdrawal/payment business logic lives here;
# those higher flows (P5/P7) compose these generic primitives.
#
# Posting model: validate -> lock customer (ADR-0005) -> idempotent replay
# check (I-7/RRF-12) -> compute balance_after cache under lock (I-3) ->
# insert + submit (append-only immutable, ADR-0006 L1). Reversal/adjustment
# never mutate or delete an existing entry (I-9).

import frappe
from frappe.utils import now_datetime

from . import balance_service, idempotency_service, lock_service
from .constants import (
    ASSET_LEDGER,
    AUDIT_LOG,
    FIAT_ACCOUNT,
    FIAT_LEDGER,
    FIAT_ENTRY_TYPES,
    ASSET_ENTRY_TYPES,
    MAX_KEY_LEN,
    RIAL,
)
from .exceptions import InsufficientBalance, InvalidLedgerEntry

# Required canonical fields on every ledger entry (Foundation D).
LEDGER_FIELDS = (
    "customer", "account", "asset_code", "signed_amount", "entry_type",
    "reference_doctype", "reference_name", "idempotency_key", "posting_datetime",
)


def _validate(ledger, customer, account, asset_code, signed_amount,
              entry_type, reference_doctype, reference_name, idempotency_key):
    if not customer:
        raise InvalidLedgerEntry("customer is required")
    if not account:
        raise InvalidLedgerEntry("account is required")
    if not asset_code:
        raise InvalidLedgerEntry("asset_code is required (I-11)")
    # No float for money/asset; bool is an int subclass -> reject explicitly.
    if isinstance(signed_amount, bool) or not isinstance(signed_amount, int):
        raise InvalidLedgerEntry("signed_amount must be an integer (no float for money)")
    if signed_amount == 0:
        raise InvalidLedgerEntry("signed_amount must be non-zero")
    if ledger == FIAT_LEDGER:
        if asset_code != RIAL:
            raise InvalidLedgerEntry("Fiat Wallet Ledger requires asset_code=RIAL (I-11)")
        if entry_type not in FIAT_ENTRY_TYPES:
            raise InvalidLedgerEntry("invalid fiat entry_type: {0}".format(entry_type))
    elif ledger == ASSET_LEDGER:
        if asset_code == RIAL:
            raise InvalidLedgerEntry("Asset Ledger asset_code must not be RIAL (I-11)")
        if entry_type not in ASSET_ENTRY_TYPES:
            raise InvalidLedgerEntry("invalid asset entry_type: {0}".format(entry_type))
    else:
        raise InvalidLedgerEntry("unknown ledger: {0}".format(ledger))
    if not reference_doctype or not reference_name:
        raise InvalidLedgerEntry("reference_doctype/reference_name required (I-5)")
    if not idempotency_key:
        raise InvalidLedgerEntry("idempotency_key required (I-7)")
    if len(idempotency_key) > MAX_KEY_LEN:
        raise InvalidLedgerEntry("idempotency_key exceeds {0} chars (RRF-12)".format(MAX_KEY_LEN))


def _post_entry(ledger, *, customer, account, asset_code, signed_amount, entry_type,
                reference_doctype, reference_name, idempotency_key,
                posting_datetime=None, enforce_non_negative=False, reversal_of=None):
    _validate(ledger, customer, account, asset_code, signed_amount,
              entry_type, reference_doctype, reference_name, idempotency_key)

    lock_service.lock_customer_balance(customer)  # mutex (ADR-0005)

    # I-7 / RRF-12: idempotent replay -> return the existing entry, no-op.
    existing = idempotency_service.find_existing_entry(ledger, idempotency_key)
    if existing:
        return frappe.get_doc(ledger, existing)

    current = balance_service._derived(ledger, customer, asset_code)
    new_balance = current + signed_amount
    if enforce_non_negative and new_balance < 0:
        raise InsufficientBalance(
            "posting would make balance negative ({0} -> {1}) (I-8)".format(current, new_balance)
        )

    doc = frappe.get_doc({
        "doctype": ledger,
        "customer": customer,
        "account": account,
        "asset_code": asset_code,
        "signed_amount": signed_amount,
        "entry_type": entry_type,
        "reference_doctype": reference_doctype,
        "reference_name": reference_name,
        "idempotency_key": idempotency_key,
        "reversal_of": reversal_of,
        "balance_after": new_balance,   # cache only, under mutex (I-3)
        "posting_datetime": posting_datetime or now_datetime(),
    })
    doc.flags.ignore_permissions = True

    frappe.db.savepoint("sdg_post_insert")
    try:
        doc.insert(ignore_permissions=True)
        doc.submit()   # append-only: submit right after insert (ADR-0006 L1)
    except Exception:
        # Lost a concurrent race on the UNIQUE idempotency_key -> treat as no-op.
        frappe.db.rollback(save_point="sdg_post_insert")
        existing = idempotency_service.find_existing_entry(ledger, idempotency_key)
        if existing:
            return frappe.get_doc(ledger, existing)
        raise
    return doc


def post_fiat_entry(*, customer, signed_amount, entry_type, reference_doctype,
                    reference_name, idempotency_key, posting_datetime=None,
                    enforce_non_negative=False, account=FIAT_ACCOUNT):
    """Post one Fiat Wallet Ledger entry (asset_code=RIAL). Idempotent & immutable."""
    return _post_entry(
        FIAT_LEDGER, customer=customer, account=account, asset_code=RIAL,
        signed_amount=signed_amount, entry_type=entry_type,
        reference_doctype=reference_doctype, reference_name=reference_name,
        idempotency_key=idempotency_key, posting_datetime=posting_datetime,
        enforce_non_negative=enforce_non_negative,
    )


def ensure_asset_account(customer, asset_code):
    """Get-or-create the (customer, asset_code) Asset Account container."""
    name = frappe.db.get_value("Asset Account", {"customer": customer, "asset_code": asset_code}, "name")
    if name:
        return name
    doc = frappe.get_doc({
        "doctype": "Asset Account", "customer": customer,
        "asset_code": asset_code, "status": "ACTIVE",
    })
    doc.flags.ignore_permissions = True
    doc.insert(ignore_permissions=True)
    return doc.name


def post_asset_entry(*, customer, asset_code, signed_amount, entry_type, reference_doctype,
                     reference_name, idempotency_key, posting_datetime=None,
                     enforce_non_negative=False, account=None):
    """Post one Asset Ledger entry (asset_code != RIAL). Idempotent & immutable."""
    # Enforce the single-asset rule (I-11) before any account side-effect, so an
    # invalid asset_code never auto-creates an Asset Account container.
    if asset_code == RIAL:
        raise InvalidLedgerEntry("Asset Ledger asset_code must not be RIAL (I-11)")
    if not account:
        account = ensure_asset_account(customer, asset_code)
    return _post_entry(
        ASSET_LEDGER, customer=customer, account=account, asset_code=asset_code,
        signed_amount=signed_amount, entry_type=entry_type,
        reference_doctype=reference_doctype, reference_name=reference_name,
        idempotency_key=idempotency_key, posting_datetime=posting_datetime,
        enforce_non_negative=enforce_non_negative,
    )


def post_atomic(customer, legs, *, enforce_non_negative=True):
    """Atomic multi-leg post (I-13): all legs in one savepoint; any failure
    rolls back every leg (no partial posting). Each leg is a dict with a
    'ledger' key of 'fiat'|'asset' plus the kwargs for the matching post_*.
    """
    lock_service.lock_customer_balance(customer)
    frappe.db.savepoint("sdg_atomic")
    try:
        out = []
        for leg in legs:
            kind = leg["ledger"]
            params = {k: v for k, v in leg.items() if k != "ledger"}
            params.setdefault("enforce_non_negative", enforce_non_negative)
            if kind == "fiat":
                out.append(post_fiat_entry(customer=customer, **params))
            elif kind == "asset":
                out.append(post_asset_entry(customer=customer, **params))
            else:
                raise InvalidLedgerEntry("leg.ledger must be 'fiat' or 'asset'")
        return out
    except Exception:
        frappe.db.rollback(save_point="sdg_atomic")
        raise


def write_audit_log(*, event_type, actor, customer=None, reference_doctype=None,
                    reference_name=None, payload=None):
    """Append one immutable Audit Log entry (I-15 primitive, used by reversal/adjustment)."""
    doc = frappe.get_doc({
        "doctype": AUDIT_LOG,
        "event_type": event_type,
        "actor": actor or frappe.session.user,
        "customer": customer,
        "reference_doctype": reference_doctype,
        "reference_name": reference_name,
        "payload": payload,
        "event_datetime": now_datetime(),
    })
    doc.flags.ignore_permissions = True
    doc.insert(ignore_permissions=True)
    doc.submit()
    return doc
