# Copyright (c) 2026, Sandoghche and contributors
# For license information, please see license.txt
#
# Phase 6A — Sandoghche Quote (customer-facing BUY pre-invoice / «پیش‌فاکتور»).
#
# SCHEMA ONLY: no financial logic lives in the controller (Foundation L1;
# 004-frappe-architecture.md). Quote creation, ownership scoping, expiry and
# status transitions all live in the Service Layer (services/quote_service.py).
#
# This is NOT a Price Snapshot. A Price Snapshot is the settlement-grade, IMMUTABLE
# price lock consumed 1:1 by a Trade Order at settlement (RRF-16/26, docs 003 §4).
# A Sandoghche Quote is a mutable, customer-owned price PREVIEW with a short TTL:
# it never settles, never creates ledger entries, and never moves balance. It is
# deliberately absent from the immutability triggers (setup.py) so its status can
# transition ACTIVE → EXPIRED / CANCELLED / USED.

from frappe.model.document import Document


class SandoghcheQuote(Document):
	pass
