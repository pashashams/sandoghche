# Copyright (c) 2026, Sandoghche
# P2 I-13 tests: multi-leg posting is atomic (all-or-nothing).

import uuid

import frappe
from frappe.tests.utils import FrappeTestCase

from sandoghche_core.services import balance_service, ledger_service
from sandoghche_core.services.exceptions import InvalidLedgerEntry

from .helpers import make_customer, uref


class TestAtomicPosting(FrappeTestCase):
    def test_atomic_rolls_back_on_failure(self):  # I-13
        c = make_customer()
        legs = [
            {"ledger": "fiat", "signed_amount": 1000, "entry_type": "DEPOSIT",
             "reference_doctype": "PG", "reference_name": uref("PG"),
             "idempotency_key": "A1:" + uuid.uuid4().hex},
            {"ledger": "fiat", "signed_amount": 0, "entry_type": "DEPOSIT",   # invalid -> aborts batch
             "reference_doctype": "PG", "reference_name": uref("PG"),
             "idempotency_key": "A2:" + uuid.uuid4().hex},
        ]
        with self.assertRaises(InvalidLedgerEntry):
            ledger_service.post_atomic(c, legs, enforce_non_negative=False)
        self.assertEqual(balance_service.get_derived_fiat_balance(c), 0)
        self.assertEqual(frappe.db.count("Fiat Wallet Ledger", {"customer": c}), 0)

    def test_atomic_success_posts_all_legs(self):  # I-13
        c = make_customer()
        legs = [
            {"ledger": "fiat", "signed_amount": 5000, "entry_type": "DEPOSIT",
             "reference_doctype": "PG", "reference_name": uref("PG"),
             "idempotency_key": "B1:" + uuid.uuid4().hex},
            {"ledger": "asset", "asset_code": "GOLD18", "signed_amount": 2_000_000,
             "entry_type": "TRADE_BUY_CREDIT", "reference_doctype": "Trade Order",
             "reference_name": uref("TO"), "idempotency_key": "B2:" + uuid.uuid4().hex},
        ]
        out = ledger_service.post_atomic(c, legs, enforce_non_negative=False)
        self.assertEqual(len(out), 2)
        self.assertEqual(balance_service.get_derived_fiat_balance(c), 5000)
        self.assertEqual(balance_service.get_derived_asset_balance(c, "GOLD18"), 2_000_000)
