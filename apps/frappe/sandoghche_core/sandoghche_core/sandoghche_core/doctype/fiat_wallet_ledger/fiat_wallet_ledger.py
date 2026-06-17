# Copyright (c) 2026, Sandoghche and contributors
# For license information, please see license.txt
#
# P1 = SCHEMA ONLY. No financial logic in DocType controllers
# (Foundation Contract v1.1; 004-frappe-architecture.md L1).
# All money movement / settlement / state transitions live in the
# Service Layer (L2) and are introduced in P2 -- NOT here.
# IMMUTABLE ledger/audit/price DocType (Foundation I-1, RRF-09).
# Schema-only in P1. Append-only by design; UI write/delete/cancel/amend
# are removed via permissions. True enforcement (controller throw + DB
# trigger BEFORE UPDATE/DELETE) is P2 hardening -- NOT implemented here.

from frappe.model.document import Document


class FiatWalletLedger(Document):
	pass
