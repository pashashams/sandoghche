# Copyright (c) 2026, Sandoghche
# Schema guards: composite indexes (Gate B) + DB-level immutability triggers
# (Gate C, ADR-0006 L4). Idempotent; safe on fresh install and repeated migrate;
# non-destructive (only manages indexes/triggers, never data). NO financial logic.
#
# Wired to after_install + after_migrate (see hooks.py) because patches.txt
# entries are SKIPPED on a fresh install (Frappe marks them already-applied).

import frappe

LEDGERS = ("Fiat Wallet Ledger", "Asset Ledger")
_INDEX_FIELDS = ["customer", "asset_code"]
_INDEX_NAME = "customer_asset_code_index"

# Immutable DocTypes protected by DB triggers (ADR-0006, Foundation I-1).
# Submittable -> blocked once docstatus=1 (insert+submit is allowed). Price Tick
# is append-only and never submitted -> blocked unconditionally.
_IMMUTABLE_SUBMITTABLE = ("Fiat Wallet Ledger", "Asset Ledger", "Audit Log", "Price Snapshot")
_IMMUTABLE_APPEND_ONLY = ("Price Tick",)


def ensure_ledger_indexes():
	"""Create the composite (customer, asset_code) index on both ledgers. Idempotent."""
	for doctype in LEDGERS:
		if not frappe.db.has_index(f"tab{doctype}", _INDEX_NAME):
			frappe.db.add_index(doctype, _INDEX_FIELDS, _INDEX_NAME)


def _trigger_name(doctype, op):
	return "sdg_imm_{0}_{1}".format(doctype.lower().replace(" ", "_"), op)


def _ensure_trigger(doctype, op, submittable):
	"""(Re)create one BEFORE UPDATE/DELETE immutability trigger. Idempotent."""
	table = "tab{0}".format(doctype)
	name = _trigger_name(doctype, op)
	# Submittable rows are immutable once submitted (docstatus=1); the initial
	# insert (docstatus=0) and the submit transition (OLD.docstatus=0) are allowed.
	# Append-only rows (Price Tick) are never updated/deleted at all.
	cond = "OLD.docstatus = 1" if submittable else "1 = 1"
	verb = "modified" if op == "update" else "deleted"
	frappe.db.sql_ddl("DROP TRIGGER IF EXISTS `{0}`".format(name))
	frappe.db.sql_ddl(
		"CREATE TRIGGER `{name}` BEFORE {OP} ON `{table}` FOR EACH ROW "
		"BEGIN IF {cond} THEN SIGNAL SQLSTATE '45000' "
		"SET MESSAGE_TEXT = 'SANDOGHCHE_IMMUTABLE: {doctype} row cannot be {verb}'; "
		"END IF; END".format(name=name, OP=op.upper(), table=table, cond=cond,
		                     doctype=doctype, verb=verb)
	)


def ensure_immutability_triggers():
	"""Create BEFORE UPDATE/DELETE triggers on all immutable tables (ADR-0006 L4)."""
	for doctype in _IMMUTABLE_SUBMITTABLE:
		_ensure_trigger(doctype, "update", submittable=True)
		_ensure_trigger(doctype, "delete", submittable=True)
	for doctype in _IMMUTABLE_APPEND_ONLY:
		_ensure_trigger(doctype, "update", submittable=False)
		_ensure_trigger(doctype, "delete", submittable=False)


def ensure_schema_guards():
	"""Single idempotent entry point for after_install / after_migrate / patches."""
	ensure_ledger_indexes()
	ensure_immutability_triggers()
