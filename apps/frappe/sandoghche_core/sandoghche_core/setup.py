# Copyright (c) 2026, Sandoghche
# Schema-only setup helpers (P1 / Gate B). NO financial logic, NO DB triggers.
#
# Gate B requires a composite secondary index (customer, asset_code) on both
# immutable ledgers. A patches.txt entry is SKIPPED on a *fresh* install (Frappe
# marks all patches as already-applied), so the index is also created via the
# idempotent after_install / after_migrate hooks below.

import frappe

LEDGERS = ("Fiat Wallet Ledger", "Asset Ledger")
_INDEX_FIELDS = ["customer", "asset_code"]
_INDEX_NAME = "customer_asset_code_index"


def ensure_ledger_indexes():
	"""Create the composite (customer, asset_code) index on both ledgers. Idempotent."""
	for doctype in LEDGERS:
		if not frappe.db.has_index(f"tab{doctype}", _INDEX_NAME):
			frappe.db.add_index(doctype, _INDEX_FIELDS, _INDEX_NAME)
