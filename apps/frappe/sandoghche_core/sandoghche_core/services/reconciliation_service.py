# Copyright (c) 2026, Sandoghche
# P5A reconciliation hooks for PSP discrepancies. This records evidence only;
# it never fabricates balance and never posts ledger entries.

import frappe

from . import audit_service

RISK_FLAG = "Risk Flag"


def record_payment_discrepancy(
    *,
    actor,
    customer,
    payment_name,
    reason,
    payload=None,
    ip=None,
    severity="HIGH",
):
    doc = frappe.get_doc({
        "doctype": RISK_FLAG,
        "customer": customer,
        "flag_type": "FRAUD",
        "severity": severity,
        "flag_status": "OPEN",
        "reason": "Payment verification discrepancy: {0} - {1}".format(
            payment_name, reason
        ),
        "raised_by": "payment_service",
    })
    doc.flags.ignore_permissions = True
    doc.insert(ignore_permissions=True)

    audit_service.record(
        "PAYMENT_DISCREPANCY",
        actor=actor,
        customer=customer,
        reference_doctype="Payment Gateway Transaction",
        reference_name=payment_name,
        payload=payload or {"reason": reason},
        ip_address=ip,
    )
    return doc.name
