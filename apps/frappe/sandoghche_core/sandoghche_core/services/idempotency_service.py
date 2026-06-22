# Copyright (c) 2026, Sandoghche
# P2 idempotency primitives (I-7, RRF-12). The DB UNIQUE index on
# `idempotency_key` is the final guarantee; this existence-check is the
# "no-op success" fast path before insert.

import frappe


def find_existing_entry(ledger, idempotency_key):
    """Return the name of an existing ledger entry with this key, or None."""
    if not idempotency_key:
        return None
    return frappe.db.get_value(ledger, {"idempotency_key": idempotency_key}, "name")
