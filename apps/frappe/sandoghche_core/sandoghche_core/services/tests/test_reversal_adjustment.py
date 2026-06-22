# Copyright (c) 2026, Sandoghche
# P2 tests: reversal (I-9, RRF-03) and adjustment metadata + audit.

import uuid

import frappe
from frappe.tests.utils import FrappeTestCase

from sandoghche_core.services import adjustment_service, balance_service, ledger_service, reversal_service
from sandoghche_core.services.exceptions import InsufficientBalance, InvalidLedgerEntry

from .helpers import deposit, make_customer, uref


class TestReversalAdjustment(FrappeTestCase):
    def test_reversal_opposite_entry_original_intact(self):  # I-9
        c = make_customer()
        e = deposit(c, 1000)
        before = frappe.db.count("Fiat Wallet Ledger", {"customer": c})
        rev = reversal_service.reverse_ledger_entry(
            "Fiat Wallet Ledger", e.name, reason="test", actor="Administrator")
        self.assertEqual(int(rev.signed_amount), -1000)
        self.assertEqual(rev.reversal_of, e.name)
        self.assertEqual(rev.entry_type, "REVERSAL")
        self.assertEqual(balance_service.get_derived_fiat_balance(c), 0)
        # original untouched, nothing deleted
        orig = frappe.get_doc("Fiat Wallet Ledger", e.name)
        self.assertEqual(int(orig.signed_amount), 1000)
        self.assertEqual(orig.docstatus, 1)
        self.assertEqual(frappe.db.count("Fiat Wallet Ledger", {"customer": c}), before + 1)

    def test_reversal_idempotent(self):  # I-9
        c = make_customer()
        e = deposit(c, 500)
        r1 = reversal_service.reverse_ledger_entry("Fiat Wallet Ledger", e.name, reason="x", actor="Administrator")
        r2 = reversal_service.reverse_ledger_entry("Fiat Wallet Ledger", e.name, reason="x", actor="Administrator")
        self.assertEqual(r1.name, r2.name)
        self.assertEqual(balance_service.get_derived_fiat_balance(c), 0)

    def test_reversal_into_negative_rejected(self):  # RRF-03
        c = make_customer()
        e = deposit(c, 1000)
        ledger_service.post_fiat_entry(
            customer=c, signed_amount=-1000, entry_type="FEE",
            reference_doctype="Trade Order", reference_name=uref("TO"),
            idempotency_key="FEE:" + uuid.uuid4().hex)
        self.assertEqual(balance_service.get_derived_fiat_balance(c), 0)
        with self.assertRaises(InsufficientBalance):
            reversal_service.reverse_ledger_entry("Fiat Wallet Ledger", e.name, reason="x", actor="Administrator")

    def test_adjustment_requires_metadata(self):
        c = make_customer()
        with self.assertRaises(InvalidLedgerEntry):
            adjustment_service.post_adjustment(
                customer=c, ledger="Fiat Wallet Ledger", signed_amount=100, reason=None,
                reference_doctype="PG", reference_name="x", actor="Administrator",
                idempotency_key="ADJ:" + uuid.uuid4().hex)

    def test_adjustment_posts_and_audits(self):  # I-15 primitive
        c = make_customer()
        before = frappe.db.count("Audit Log", {"event_type": "LEDGER_ADJUSTMENT"})
        e = adjustment_service.post_adjustment(
            customer=c, ledger="Fiat Wallet Ledger", signed_amount=250, reason="correction",
            reference_doctype="Audit Log", reference_name=uref("AUD"), actor="Administrator",
            idempotency_key="ADJ:" + uuid.uuid4().hex)
        self.assertEqual(e.entry_type, "ADJUSTMENT")
        self.assertEqual(balance_service.get_derived_fiat_balance(c), 250)
        self.assertEqual(frappe.db.count("Audit Log", {"event_type": "LEDGER_ADJUSTMENT"}), before + 1)
