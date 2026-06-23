# Copyright (c) 2026, Sandoghche
# P4 audit helper (I-15). Every sensitive identity/onboarding action writes
# exactly one Audit Log. Audit Log is submittable + immutable (P2 triggers), so
# we insert then submit. Payload must already be redacted — never store a raw
# OTP code, full PAN, or secret.

import frappe
from frappe.utils import now_datetime

from .identity_constants import AUDIT_LOG


def record(event_type, *, actor=None, customer=None, reference_doctype=None,
           reference_name=None, payload=None, ip_address=None):
    """Write and submit one Audit Log entry. Returns its name. `payload` is a dict
    stored in the JSON field (Frappe serializes it); never include a raw OTP code,
    full PAN, or secret."""
    doc = frappe.get_doc({
        "doctype": AUDIT_LOG,
        "event_type": event_type,
        "actor": actor,
        "customer": customer,
        "reference_doctype": reference_doctype,
        "reference_name": reference_name,
        "payload": payload,
        "ip_address": ip_address,
        "event_datetime": now_datetime(),
    })
    doc.flags.ignore_permissions = True
    doc.insert(ignore_permissions=True)
    doc.submit()
    return doc.name
