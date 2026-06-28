# Copyright (c) 2026, Sandoghche
# Test helpers. Per testing strategy §6, all seed balance flows through the
# Service Layer (never a direct ledger insert) so fixtures honour the invariants.

import uuid

import frappe
from frappe.utils import now_datetime

from sandoghche_core.services import ledger_service
from sandoghche_core.services.identity_constants import BANK_VERIFIED


def make_customer():
    doc = frappe.get_doc({
        "doctype": "Customer Profile",
        "full_name": "Test Customer",
        "mobile": "0" + uuid.uuid4().hex[:10],
        "is_active": 1,
    })
    doc.flags.ignore_permissions = True
    doc.insert(ignore_permissions=True)
    return doc.name


def uref(prefix="REF"):
    return "{0}-{1}".format(prefix, uuid.uuid4().hex[:10])


def deposit(customer, amount, key=None):
    return ledger_service.post_fiat_entry(
        customer=customer, signed_amount=amount, entry_type="DEPOSIT",
        reference_doctype="Payment Gateway Transaction", reference_name=uref("PG"),
        idempotency_key=key or ("DEP:" + uuid.uuid4().hex),
    )


def make_verified_bank_account(customer):
    digits = "".join(str(int(c, 16) % 10) for c in uuid.uuid4().hex[:24])
    doc = frappe.get_doc({
        "doctype": "Bank Account",
        "customer": customer,
        "account_holder_name": "Test Customer",
        "iban": "IR" + digits,
        "card_number": "603799••••••" + digits[-4:],
        "bank_name": "Sandbox Bank",
        "status": BANK_VERIFIED,
        "verified_on": now_datetime(),
        "is_default": 1,
    })
    doc.flags.ignore_permissions = True
    doc.insert(ignore_permissions=True)
    return doc.name


# ── Identity test helpers (P4) ───────────────────────────────────────────────


def rand_mobile():
    """A unique valid 09XXXXXXXXX mobile (avoids cross-test OTP cache collisions)."""
    digits = "".join(str(int(c, 16) % 10) for c in uuid.uuid4().hex[:9])
    return "09" + digits


def make_customer_by_mobile(mobile=None):
    """Register a customer via the identity service (register-or-login path)."""
    from sandoghche_core.services import identity_service
    return identity_service.get_or_create_customer_by_mobile(mobile or rand_mobile())
