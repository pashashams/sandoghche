# Copyright (c) 2026, Sandoghche
# P5A withdrawal request service. This phase only places the HOLD; real payout
# dispatch/settlement is intentionally out of scope.

import uuid

import frappe

from . import audit_service, bank_account_service, ledger_service
from .constants import MAX_KEY_LEN
from .exceptions import InsufficientBalance, PaymentError, PermissionScopeError
from .identity_constants import (
    BANK_ACCOUNT,
    BANK_VERIFIED,
    CUSTOMER_PROFILE,
    ERR_FORBIDDEN,
    ERR_NOT_FOUND,
)

WITHDRAWAL_REQUEST = "Withdrawal Request"


def _require_customer(actor):
    if not actor:
        raise PaymentError("UNAUTHENTICATED")
    if not frappe.db.exists(CUSTOMER_PROFILE, actor):
        raise PaymentError(ERR_NOT_FOUND)
    return actor


def _positive_int(value):
    if isinstance(value, bool) or value is None:
        raise PaymentError("AMOUNT_OUT_OF_RANGE")
    if isinstance(value, float):
        raise PaymentError("AMOUNT_OUT_OF_RANGE")
    try:
        amount = int(str(value).strip())
    except Exception:
        raise PaymentError("AMOUNT_OUT_OF_RANGE")
    if amount <= 0:
        raise PaymentError("AMOUNT_OUT_OF_RANGE")
    return amount


def _idempotency_key(value):
    key = str(value or "").strip() or "WR_HOLD:{0}".format(uuid.uuid4().hex)
    if len(key) > MAX_KEY_LEN:
        raise PaymentError("VALIDATION_ERROR")
    return key


def _withdrawal_view(doc, *, idempotent_replay=False):
    bank_masked = None
    if doc.bank_account:
        iban = frappe.db.get_value(BANK_ACCOUNT, doc.bank_account, "iban")
        bank_masked = bank_account_service.mask_iban(iban)
    return {
        "name": doc.name,
        "status": doc.status,
        "amount_rial": int(doc.amount_rial or 0),
        "bank_account": doc.bank_account,
        "bank_masked": bank_masked,
        "created_at": str(doc.creation) if doc.creation else None,
        "idempotent_replay": idempotent_replay,
    }


def _load_verified_bank(actor, bank_account=None):
    if bank_account:
        doc = bank_account_service._load_owned(actor, bank_account)
        if doc.status != BANK_VERIFIED:
            raise PaymentError("BANK_NOT_VERIFIED")
        return doc

    rows = frappe.get_all(
        BANK_ACCOUNT,
        filters={"customer": actor, "status": BANK_VERIFIED},
        pluck="name",
        order_by="is_default desc, creation desc",
        limit_page_length=1,
    )
    if not rows:
        raise PaymentError("BANK_NOT_VERIFIED")
    return frappe.get_doc(BANK_ACCOUNT, rows[0])


def request_withdrawal(
    actor,
    *,
    amount_rial,
    bank_account=None,
    idempotency_key=None,
    ip=None,
):
    customer = _require_customer(actor)
    amount = _positive_int(amount_rial)
    key = _idempotency_key(idempotency_key)

    existing = frappe.db.get_value(
        WITHDRAWAL_REQUEST, {"hold_idempotency_key": key}, "name"
    )
    if existing:
        doc = frappe.get_doc(WITHDRAWAL_REQUEST, existing)
        if doc.customer != customer:
            raise PermissionScopeError(ERR_FORBIDDEN)
        return _withdrawal_view(doc, idempotent_replay=True)

    bank_doc = _load_verified_bank(customer, bank_account=bank_account)
    doc = frappe.get_doc({
        "doctype": WITHDRAWAL_REQUEST,
        "customer": customer,
        "bank_account": bank_doc.name,
        "amount_rial": amount,
        "status": "REQUESTED",
        "hold_idempotency_key": key,
    })
    doc.flags.ignore_permissions = True

    frappe.db.savepoint("sdg_withdrawal_request")
    try:
        doc.insert(ignore_permissions=True)
        ledger_service.post_fiat_entry(
            customer=customer,
            signed_amount=-amount,
            entry_type="WITHDRAWAL_HOLD",
            reference_doctype=WITHDRAWAL_REQUEST,
            reference_name=doc.name,
            idempotency_key=key,
            enforce_non_negative=True,
        )
        audit_service.record(
            "WITHDRAWAL_REQUESTED",
            actor=actor,
            customer=customer,
            reference_doctype=WITHDRAWAL_REQUEST,
            reference_name=doc.name,
            payload={
                "amount_rial": amount,
                "bank_account": bank_doc.name,
                "bank_masked": bank_account_service.mask_iban(bank_doc.iban),
            },
            ip_address=ip,
        )
    except InsufficientBalance:
        frappe.db.rollback(save_point="sdg_withdrawal_request")
        raise PaymentError("INSUFFICIENT_FIAT_BALANCE")
    except Exception:
        frappe.db.rollback(save_point="sdg_withdrawal_request")
        existing = frappe.db.get_value(
            WITHDRAWAL_REQUEST, {"hold_idempotency_key": key}, "name"
        )
        if existing:
            return _withdrawal_view(
                frappe.get_doc(WITHDRAWAL_REQUEST, existing),
                idempotent_replay=True,
            )
        raise

    return _withdrawal_view(doc)
