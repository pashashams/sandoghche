# Copyright (c) 2026, Sandoghche
# P4 identity service. Owns Customer Profile create/lookup, the masked profile
# view, and the derived kyc_tier / risk_level (RRF-24; virtual, never persisted).
# Scope is enforced by actor (RRF-19): a caller may only read/update its own
# Customer Profile. No financial logic.

import frappe
from frappe.utils import now_datetime

from . import audit_service
from .exceptions import IdentityError, PermissionScopeError
from .identity_constants import (
    BANK_VERIFIED,
    CUSTOMER_PROFILE,
    ERR_FORBIDDEN,
    ERR_NOT_FOUND,
    KYC_SUSPENDED,
    KYC_VERIFIED,
    RISK_BLOCKED,
    RISK_LOW,
    TIER_0,
    TIER_1,
    TIER_2,
)

# Fields a customer may update about themselves. mobile is OTP-verified and
# national_id is set by the KYC flow — neither is editable here.
UPDATABLE_FIELDS = ("full_name", "email")


def get_or_create_customer_by_mobile(mobile):
    """Register-or-login: return the Customer Profile name for a verified mobile,
    creating it on first login. Mobile is unique (schema), so this is idempotent."""
    existing = frappe.db.get_value(CUSTOMER_PROFILE, {"mobile": mobile}, "name")
    if existing:
        return existing
    doc = frappe.get_doc({
        "doctype": CUSTOMER_PROFILE,
        "full_name": "کاربر صندوقچه",
        "mobile": mobile,
        "kyc_status": "UNVERIFIED",
        "is_active": 1,
        "registered_on": now_datetime(),
    })
    doc.flags.ignore_permissions = True
    doc.insert(ignore_permissions=True)
    audit_service.record(
        "CUSTOMER_REGISTER", actor=doc.name, customer=doc.name,
        reference_doctype=CUSTOMER_PROFILE, reference_name=doc.name,
    )
    return doc.name


def _require_self(actor, customer):
    """Actor scoping (RRF-19): the actor must be the customer it targets."""
    if not actor or actor != customer:
        raise PermissionScopeError(ERR_FORBIDDEN)


def derive_tier(customer):
    """Virtual kyc_tier (docs 005 §1). TIER_0 until KYC verified, TIER_2 once a
    verified bank account exists, else TIER_1."""
    kyc_status = frappe.db.get_value(CUSTOMER_PROFILE, customer, "kyc_status")
    if kyc_status != KYC_VERIFIED:
        return TIER_0
    if frappe.db.exists("Bank Account", {"customer": customer, "status": BANK_VERIFIED}):
        return TIER_2
    return TIER_1


def derive_risk(customer):
    """Virtual risk_level. P4: BLOCKED if the account is suspended, else LOW.
    Risk Flag-driven escalation arrives with the risk engine (P8)."""
    kyc_status = frappe.db.get_value(CUSTOMER_PROFILE, customer, "kyc_status")
    if kyc_status == KYC_SUSPENDED:
        return RISK_BLOCKED
    return RISK_LOW


def mask_mobile(mobile):
    if not mobile or len(mobile) < 7:
        return mobile
    return mobile[:4] + "•••" + mobile[-4:]


def mask_national_id(national_id):
    if not national_id:
        return None
    return "•" * max(0, len(national_id) - 3) + national_id[-3:]


def profile_view(actor, customer=None):
    """Masked, customer-safe profile view with derived tier/risk. Defaults the
    target to the actor itself."""
    customer = customer or actor
    _require_self(actor, customer)
    doc = frappe.db.get_value(
        CUSTOMER_PROFILE, customer,
        ["name", "full_name", "mobile", "national_id", "email",
         "kyc_status", "is_active", "registered_on"],
        as_dict=True,
    )
    if not doc:
        raise IdentityError(ERR_NOT_FOUND)
    return {
        "customer": doc.name,
        "full_name": doc.full_name,
        "mobile_masked": mask_mobile(doc.mobile),
        "national_id_masked": mask_national_id(doc.national_id),
        "email": doc.email,
        "kyc_status": doc.kyc_status,
        "kyc_tier": derive_tier(customer),
        "risk_level": derive_risk(customer),
        "is_active": bool(doc.is_active),
        "registered_on": str(doc.registered_on) if doc.registered_on else None,
    }


def update_profile(actor, customer=None, **fields):
    """Update a customer's own basic fields (full_name, email only)."""
    customer = customer or actor
    _require_self(actor, customer)
    doc = frappe.get_doc(CUSTOMER_PROFILE, customer)
    changed = {}
    for key in UPDATABLE_FIELDS:
        if key in fields and fields[key] is not None:
            doc.set(key, fields[key])
            changed[key] = fields[key]
    if changed:
        doc.flags.ignore_permissions = True
        doc.save(ignore_permissions=True)
        audit_service.record(
            "PROFILE_UPDATE", actor=actor, customer=customer,
            reference_doctype=CUSTOMER_PROFILE, reference_name=customer,
            payload={"fields": list(changed.keys())},
        )
    return profile_view(actor, customer)
