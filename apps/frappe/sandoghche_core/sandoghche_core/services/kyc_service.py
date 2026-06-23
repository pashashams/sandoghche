# Copyright (c) 2026, Sandoghche
# P4 KYC service (Shahkar-style, docs 005 §1-§2). Each attempt is an immutable
# KYC Verification (submittable). The result drives Customer Profile.kyc_status;
# kyc_tier is derived (never written here). Idempotent per (customer, national_id).
# No financial logic; no money movement.

import re

import frappe
from frappe.utils import now_datetime

from . import audit_service, identity_service
from .exceptions import IdentityError
from .identity_constants import (
    CUSTOMER_PROFILE,
    ERR_KYC_ALREADY_VERIFIED,
    ERR_NATIONAL_ID_INVALID,
    KYC_FAIL,
    KYC_KEY,
    KYC_PASS,
    KYC_PENDING,
    KYC_PENDING_REVIEW,
    KYC_REJECTED,
    KYC_VERIFICATION,
    KYC_VERIFIED,
    TIER_1,
)

_NID_RE = re.compile(r"^\d{10}$")

# provider result -> (kyc_status, profile gets national_id)
_RESULT_TO_STATUS = {
    KYC_PASS: (KYC_VERIFIED, True),
    KYC_PENDING_REVIEW: (KYC_PENDING, False),
    KYC_FAIL: (KYC_REJECTED, False),
}


def _validate_national_id(national_id):
    nid = str(national_id or "").strip()
    if not _NID_RE.match(nid):
        raise IdentityError(ERR_NATIONAL_ID_INVALID)
    return nid


def submit_kyc(actor, national_id, customer=None, ip=None):
    """Run a KYC attempt for the actor. Idempotent per (customer, national_id):
    a repeat with the same key returns the recorded result instead of re-running."""
    from .providers import get_kyc_provider

    customer = customer or actor
    identity_service._require_self(actor, customer)
    national_id = _validate_national_id(national_id)

    if frappe.db.get_value(CUSTOMER_PROFILE, customer, "kyc_status") == KYC_VERIFIED:
        raise IdentityError(ERR_KYC_ALREADY_VERIFIED)

    key = KYC_KEY.format(customer=customer, national_id=national_id)
    existing = frappe.db.get_value(
        KYC_VERIFICATION, {"idempotency_key": key},
        ["name", "verification_result"], as_dict=True,
    )
    if existing:
        return get_status(actor, customer)

    outcome = get_kyc_provider().verify_identity(
        frappe.db.get_value(CUSTOMER_PROFILE, customer, "mobile"), national_id,
    )
    result = outcome["result"]

    doc = frappe.get_doc({
        "doctype": KYC_VERIFICATION,
        "customer": customer,
        "national_id": national_id,
        "kyc_method": "SHAHKAR",
        "target_tier": TIER_1,
        "verification_result": result,
        "idempotency_key": key,
        "provider_reference": outcome.get("provider_reference"),
        "verified_on": now_datetime() if result == KYC_PASS else None,
        "notes": outcome.get("reason"),
    })
    doc.flags.ignore_permissions = True
    doc.insert(ignore_permissions=True)
    doc.submit()

    status, set_nid = _RESULT_TO_STATUS.get(result, (KYC_PENDING, False))
    profile = frappe.get_doc(CUSTOMER_PROFILE, customer)
    profile.kyc_status = status
    if set_nid:
        profile.national_id = national_id
    profile.flags.ignore_permissions = True
    profile.save(ignore_permissions=True)

    audit_service.record(
        "KYC_SUBMIT", actor=actor, customer=customer,
        reference_doctype=KYC_VERIFICATION, reference_name=doc.name,
        payload={"result": result, "provider_reference": outcome.get("provider_reference")},
        ip_address=ip,
    )
    return get_status(actor, customer)


def get_status(actor, customer=None):
    """Return the customer's KYC status, derived tier, and latest attempt."""
    customer = customer or actor
    identity_service._require_self(actor, customer)
    kyc_status = frappe.db.get_value(CUSTOMER_PROFILE, customer, "kyc_status")
    last = frappe.get_all(
        KYC_VERIFICATION, filters={"customer": customer},
        fields=["name", "verification_result", "kyc_method", "verified_on"],
        order_by="creation desc", limit=1,
    )
    return {
        "kyc_status": kyc_status,
        "kyc_tier": identity_service.derive_tier(customer),
        "last_verification": last[0] if last else None,
    }
