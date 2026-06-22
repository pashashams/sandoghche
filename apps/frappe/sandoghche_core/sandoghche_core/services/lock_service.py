# Copyright (c) 2026, Sandoghche
# P2 Balance Lock / mutex model (ADR-0005, RRF-10).
#
# Canonical rule: "control lock != balance source". The Balance Lock row (one
# per customer) is an advisory mutex acquired with FOR UPDATE; SUM(ledger) is
# read WITHOUT FOR UPDATE. Every financial mutation for a customer locks first.

import frappe

from .constants import BALANCE_LOCK


def ensure_balance_lock(customer):
    """Get-or-create the per-customer Balance Lock row (idempotent, race-safe)."""
    if frappe.db.exists(BALANCE_LOCK, customer):
        return
    frappe.db.savepoint("sdg_lock_ensure")
    try:
        doc = frappe.get_doc({"doctype": BALANCE_LOCK, "customer": customer, "lock_version": 0})
        doc.flags.ignore_permissions = True
        doc.insert(ignore_permissions=True)
    except Exception:
        # Another transaction created it between the check and insert.
        frappe.db.rollback(save_point="sdg_lock_ensure")
        if not frappe.db.exists(BALANCE_LOCK, customer):
            raise


def lock_customer_balance(customer):
    """Acquire the advisory mutex for a customer (row-level FOR UPDATE).

    Held until the surrounding transaction commits/rolls back. Serialises all
    financial operations for one customer (ADR-0005). The Balance Lock row name
    equals the customer name (autoname field:customer).
    """
    ensure_balance_lock(customer)
    frappe.db.sql(
        "SELECT name FROM `tab{0}` WHERE name=%s FOR UPDATE".format(BALANCE_LOCK),
        customer,
    )
