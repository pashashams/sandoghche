# Copyright (c) 2026, Sandoghche
# Schema-only patch (P1 / Gate B). NO financial logic, NO DB triggers.
#
# Gate B requires a composite secondary index (customer, asset_code) on both
# immutable ledgers. The UNIQUE index on `idempotency_key` is created
# automatically by Frappe from each field's `unique` flag during migrate.

import frappe


def execute():
	for doctype in ("Fiat Wallet Ledger", "Asset Ledger"):
		frappe.db.add_index(doctype, ["customer", "asset_code"])
