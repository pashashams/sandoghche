# Copyright (c) 2026, Sandoghche
# P4 bank account service (docs 005 §2, §5). Add / verify (mock provider) / list,
# all scoped to the actor (RRF-19). The full card PAN is NEVER stored — only the
# masked 6+4 form. Verification is idempotent per bank account. A verified bank
# account is what lifts a customer to TIER_2 (derived). No money movement.

import re

import frappe
from frappe.utils import now_datetime

from . import audit_service, identity_service
from .exceptions import IdentityError, PermissionScopeError, ProviderError
from .identity_constants import (
    BANK_ACCOUNT,
    BANK_PENDING,
    BANK_REJECTED,
    BANK_VERIFIED,
    BANK_VERIFY_KEY,
    ERR_BANK_VERIFY_FAILED,
    ERR_FORBIDDEN,
    ERR_IBAN_INVALID,
    ERR_NOT_FOUND,
)

_IBAN_RE = re.compile(r"^IR\d{24}$")
_CARD_RE = re.compile(r"^\d{16}$")


def _normalize_iban(iban):
    return re.sub(r"\s", "", str(iban or "")).upper()


def mask_card(card_number):
    """Store/display only first 6 + last 4 (docs 005 §5). Full PAN is discarded."""
    digits = re.sub(r"\D", "", str(card_number or ""))
    if len(digits) < 10:
        return None
    return digits[:6] + "••••••" + digits[-4:]


def mask_iban(iban):
    iban = _normalize_iban(iban)
    if len(iban) < 8:
        return iban
    return iban[:2] + "••••••••••••••••" + iban[-4:]


def _account_view(doc):
    return {
        "name": doc.name,
        "bank_name": doc.bank_name,
        "iban_masked": mask_iban(doc.iban),
        "card_masked": doc.card_number,  # already masked at rest
        "account_holder_name": doc.account_holder_name,
        "status": doc.status,
        "is_default": bool(doc.is_default),
        "verified_on": str(doc.verified_on) if doc.verified_on else None,
    }


def add_bank_account(actor, iban=None, card_number=None, account_holder_name=None,
                     bank_name=None, customer=None, ip=None):
    """Add a PENDING bank account for the actor. Requires a valid IBAN."""
    customer = customer or actor
    identity_service._require_self(actor, customer)

    iban = _normalize_iban(iban)
    if not _IBAN_RE.match(iban):
        raise IdentityError(ERR_IBAN_INVALID)
    if card_number and not _CARD_RE.match(re.sub(r"\D", "", str(card_number))):
        raise IdentityError(ERR_IBAN_INVALID)

    doc = frappe.get_doc({
        "doctype": BANK_ACCOUNT,
        "customer": customer,
        "account_holder_name": account_holder_name,
        "iban": iban,
        "card_number": mask_card(card_number) if card_number else None,
        "bank_name": bank_name,
        "status": BANK_PENDING,
    })
    doc.flags.ignore_permissions = True
    doc.insert(ignore_permissions=True)
    audit_service.record(
        "BANK_ACCOUNT_ADD", actor=actor, customer=customer,
        reference_doctype=BANK_ACCOUNT, reference_name=doc.name,
        payload={"iban_masked": mask_iban(iban)}, ip_address=ip,
    )
    return _account_view(doc)


def _load_owned(actor, bank_account):
    owner = frappe.db.get_value(BANK_ACCOUNT, bank_account, "customer")
    if not owner:
        raise IdentityError(ERR_NOT_FOUND)
    if owner != actor:
        raise PermissionScopeError(ERR_FORBIDDEN)
    return frappe.get_doc(BANK_ACCOUNT, bank_account)


def verify_bank_account(actor, bank_account, national_id=None, ip=None):
    """Verify ownership via the mock provider. Idempotent per bank account: a
    repeat returns the current state. On success the account becomes VERIFIED
    (which can lift the customer to TIER_2)."""
    from .providers import get_bank_verification_provider

    doc = _load_owned(actor, bank_account)
    if doc.status == BANK_VERIFIED:
        return _account_view(doc)

    nid = national_id or frappe.db.get_value("Customer Profile", doc.customer, "national_id")
    outcome = get_bank_verification_provider().verify_iban_ownership(
        doc.account_holder_name, doc.iban, nid,
    )

    doc.verification_idempotency_key = BANK_VERIFY_KEY.format(bank_account=doc.name)
    if outcome.get("verified"):
        doc.status = BANK_VERIFIED
        doc.verified_on = now_datetime()
    else:
        doc.status = BANK_REJECTED
    doc.flags.ignore_permissions = True
    doc.save(ignore_permissions=True)

    audit_service.record(
        "BANK_ACCOUNT_VERIFY", actor=actor, customer=doc.customer,
        reference_doctype=BANK_ACCOUNT, reference_name=doc.name,
        payload={"status": doc.status, "provider_reference": outcome.get("provider_reference")},
        ip_address=ip,
    )

    if not outcome.get("verified"):
        raise ProviderError(ERR_BANK_VERIFY_FAILED)
    return _account_view(doc)


def list_bank_accounts(actor, customer=None):
    """List the actor's own bank accounts (masked)."""
    customer = customer or actor
    identity_service._require_self(actor, customer)
    names = frappe.get_all(
        BANK_ACCOUNT, filters={"customer": customer},
        pluck="name", order_by="creation desc",
    )
    return [_account_view(frappe.get_doc(BANK_ACCOUNT, n)) for n in names]
