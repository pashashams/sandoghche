# Copyright (c) 2026, Sandoghche
# P2 invariant tests: I-2, I-3, I-5, I-7, I-8, I-11, I-16 + structural validation.

import uuid

import frappe
from frappe.tests.utils import FrappeTestCase

from sandoghche_core.services import balance_service, ledger_service
from sandoghche_core.services.exceptions import InsufficientBalance, InvalidLedgerEntry

from .helpers import deposit, make_customer, uref


class TestLedgerFoundation(FrappeTestCase):
    def test_deposit_increases_derived_balance(self):  # I-2, I-3
        c = make_customer()
        e = deposit(c, 1_000_000)
        self.assertEqual(balance_service.get_derived_fiat_balance(c), 1_000_000)
        self.assertEqual(int(e.balance_after), 1_000_000)

    def test_derived_equals_sum(self):  # I-2
        c = make_customer()
        total = 0
        for amt in (500, 1500, 999, 12345, 7):
            deposit(c, amt)
            total += amt
        ledger_service.post_fiat_entry(
            customer=c, signed_amount=-2000, entry_type="FEE",
            reference_doctype="Trade Order", reference_name=uref("TO"),
            idempotency_key="FEE:" + uuid.uuid4().hex)
        total -= 2000
        raw = frappe.db.sql(
            "SELECT COALESCE(SUM(signed_amount),0) FROM `tabFiat Wallet Ledger` "
            "WHERE customer=%s AND docstatus=1", c)[0][0]
        self.assertEqual(balance_service.get_derived_fiat_balance(c), total)
        self.assertEqual(int(raw), total)

    def test_balance_after_tracks_running_sum(self):  # I-3
        c = make_customer()
        e1 = deposit(c, 100)
        e2 = deposit(c, 50)
        self.assertEqual(int(e1.balance_after), 100)
        self.assertEqual(int(e2.balance_after), 150)

    def test_reject_float_amount(self):  # no float for money
        c = make_customer()
        with self.assertRaises(InvalidLedgerEntry):
            ledger_service.post_fiat_entry(
                customer=c, signed_amount=1.5, entry_type="DEPOSIT",
                reference_doctype="PG", reference_name="x",
                idempotency_key="K:" + uuid.uuid4().hex)

    def test_reject_zero_amount(self):
        c = make_customer()
        with self.assertRaises(InvalidLedgerEntry):
            ledger_service.post_fiat_entry(
                customer=c, signed_amount=0, entry_type="DEPOSIT",
                reference_doctype="PG", reference_name="x",
                idempotency_key="K:" + uuid.uuid4().hex)

    def test_reject_missing_reference(self):  # I-5
        c = make_customer()
        with self.assertRaises(InvalidLedgerEntry):
            ledger_service.post_fiat_entry(
                customer=c, signed_amount=10, entry_type="DEPOSIT",
                reference_doctype=None, reference_name=None,
                idempotency_key="K:" + uuid.uuid4().hex)

    def test_single_asset_rules(self):  # I-11
        c = make_customer()
        # Fiat ledger must be RIAL
        with self.assertRaises(InvalidLedgerEntry):
            ledger_service._post_entry(
                "Fiat Wallet Ledger", customer=c, account="fiat_wallet", asset_code="GOLD18",
                signed_amount=10, entry_type="DEPOSIT", reference_doctype="PG",
                reference_name="x", idempotency_key="K:" + uuid.uuid4().hex)
        # Asset ledger must not be RIAL
        with self.assertRaises(InvalidLedgerEntry):
            ledger_service.post_asset_entry(
                customer=c, asset_code="RIAL", signed_amount=10, entry_type="ADJUSTMENT",
                reference_doctype="PG", reference_name="x",
                idempotency_key="K2:" + uuid.uuid4().hex)
        # wrong entry_type for ledger
        with self.assertRaises(InvalidLedgerEntry):
            ledger_service.post_fiat_entry(
                customer=c, signed_amount=10, entry_type="TRADE_BUY_CREDIT",
                reference_doctype="PG", reference_name="x",
                idempotency_key="K3:" + uuid.uuid4().hex)

    def test_asset_entry_balance(self):  # I-2 (asset)
        c = make_customer()
        ledger_service.post_asset_entry(
            customer=c, asset_code="GOLD18", signed_amount=1_000_000,
            entry_type="TRADE_BUY_CREDIT", reference_doctype="Trade Order",
            reference_name=uref("TO"), idempotency_key="AS:" + uuid.uuid4().hex)
        self.assertEqual(balance_service.get_derived_asset_balance(c, "GOLD18"), 1_000_000)

    def test_idempotent_replay(self):  # I-7
        c = make_customer()
        key = "DEP:" + uuid.uuid4().hex
        e1 = deposit(c, 777, key=key)
        e2 = deposit(c, 777, key=key)
        self.assertEqual(e1.name, e2.name)
        self.assertEqual(frappe.db.count("Fiat Wallet Ledger", {"idempotency_key": key}), 1)
        self.assertEqual(balance_service.get_derived_fiat_balance(c), 777)

    def test_insufficient_balance_rejected(self):  # I-8
        c = make_customer()
        deposit(c, 100)
        with self.assertRaises(InsufficientBalance):
            ledger_service.post_fiat_entry(
                customer=c, signed_amount=-150, entry_type="WITHDRAWAL",
                reference_doctype="Withdrawal Request", reference_name=uref("WR"),
                idempotency_key="WD:" + uuid.uuid4().hex, enforce_non_negative=True)
        self.assertEqual(balance_service.get_derived_fiat_balance(c), 100)

    def test_spendable_and_hold(self):  # I-16
        c = make_customer()
        deposit(c, 100)
        self.assertEqual(balance_service.get_spendable_balance(c, "RIAL"), 100)
        ledger_service.post_fiat_entry(
            customer=c, signed_amount=-30, entry_type="WITHDRAWAL_HOLD",
            reference_doctype="Withdrawal Request", reference_name=uref("WR"),
            idempotency_key="HOLD:" + uuid.uuid4().hex)
        self.assertEqual(balance_service.get_derived_fiat_balance(c), 70)
        self.assertEqual(balance_service.get_spendable_balance(c, "RIAL"), 70)
        with self.assertRaises(InsufficientBalance):
            ledger_service.post_fiat_entry(
                customer=c, signed_amount=-80, entry_type="WITHDRAWAL",
                reference_doctype="Withdrawal Request", reference_name=uref("WR"),
                idempotency_key="WD:" + uuid.uuid4().hex, enforce_non_negative=True)
