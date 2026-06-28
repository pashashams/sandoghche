# Copyright (c) 2026, Sandoghche
# P5A withdrawal HOLD service tests.

import frappe
from frappe.tests.utils import FrappeTestCase

from sandoghche_core.services import balance_service, withdrawal_service
from sandoghche_core.services.exceptions import PaymentError

from .helpers import deposit, make_customer, make_verified_bank_account, uref


class TestWithdrawalService(FrappeTestCase):
    def test_request_withdrawal_posts_hold(self):
        customer = make_customer()
        bank = make_verified_bank_account(customer)
        deposit(customer, 1_000_000)

        wr = withdrawal_service.request_withdrawal(
            customer,
            amount_rial=400_000,
            bank_account=bank,
            idempotency_key=uref("WRH"),
        )

        self.assertEqual(wr["status"], "REQUESTED")
        self.assertEqual(balance_service.get_spendable_balance(customer, "RIAL"), 600_000)
        self.assertEqual(
            frappe.db.count(
                "Fiat Wallet Ledger",
                {
                    "reference_doctype": "Withdrawal Request",
                    "reference_name": wr["name"],
                    "entry_type": "WITHDRAWAL_HOLD",
                    "docstatus": 1,
                },
            ),
            1,
        )

    def test_replay_same_key_does_not_double_hold(self):
        customer = make_customer()
        bank = make_verified_bank_account(customer)
        key = uref("WRH")
        deposit(customer, 1_000_000)

        first = withdrawal_service.request_withdrawal(
            customer, amount_rial=250_000, bank_account=bank, idempotency_key=key
        )
        second = withdrawal_service.request_withdrawal(
            customer, amount_rial=250_000, bank_account=bank, idempotency_key=key
        )

        self.assertEqual(first["name"], second["name"])
        self.assertEqual(balance_service.get_spendable_balance(customer, "RIAL"), 750_000)
        self.assertEqual(
            frappe.db.count("Withdrawal Request", {"hold_idempotency_key": key}),
            1,
        )

    def test_cannot_exceed_spendable_balance(self):
        customer = make_customer()
        bank = make_verified_bank_account(customer)
        deposit(customer, 100_000)

        with self.assertRaises(PaymentError) as ctx:
            withdrawal_service.request_withdrawal(
                customer,
                amount_rial=150_000,
                bank_account=bank,
                idempotency_key=uref("WRH"),
            )

        self.assertEqual(ctx.exception.code, "INSUFFICIENT_FIAT_BALANCE")
        self.assertEqual(balance_service.get_spendable_balance(customer, "RIAL"), 100_000)
        self.assertEqual(frappe.db.count("Withdrawal Request", {"customer": customer}), 0)

    def test_requires_verified_bank_account(self):
        customer = make_customer()
        deposit(customer, 100_000)

        with self.assertRaises(PaymentError) as ctx:
            withdrawal_service.request_withdrawal(
                customer,
                amount_rial=50_000,
                idempotency_key=uref("WRH"),
            )

        self.assertEqual(ctx.exception.code, "BANK_NOT_VERIFIED")
        self.assertEqual(balance_service.get_spendable_balance(customer, "RIAL"), 100_000)
