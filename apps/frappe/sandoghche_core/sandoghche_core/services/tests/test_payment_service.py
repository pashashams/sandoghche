# Copyright (c) 2026, Sandoghche
# P5A wallet deposit service tests.

import frappe
from frappe.tests.utils import FrappeTestCase

from sandoghche_core.services import balance_service, payment_service
from sandoghche_core.services.exceptions import PaymentError

from .helpers import make_customer, uref


class TestPaymentService(FrappeTestCase):
    def test_initiate_deposit_is_idempotent(self):
        customer = make_customer()
        key = uref("PGI")

        p1 = payment_service.initiate_deposit(
            customer, amount_rial=1_000_000, idempotency_key=key
        )
        p2 = payment_service.initiate_deposit(
            customer, amount_rial=1_000_000, idempotency_key=key
        )

        self.assertEqual(p1["name"], p2["name"])
        self.assertEqual(p1["status"], "PENDING")
        self.assertEqual(
            frappe.db.count("Payment Gateway Transaction", {"idempotency_key": key}),
            1,
        )

    def test_verify_success_posts_one_deposit(self):
        customer = make_customer()
        payment = payment_service.initiate_deposit(
            customer, amount_rial=2_500_000, idempotency_key=uref("PGI")
        )

        verified = payment_service.verify_deposit(
            customer,
            payment=payment["name"],
            expected_amount_rial=2_500_000,
        )
        replay = payment_service.verify_deposit(
            customer,
            payment=payment["name"],
            expected_amount_rial=2_500_000,
        )

        self.assertEqual(verified["status"], "SUCCEEDED")
        self.assertEqual(replay["status"], "SUCCEEDED")
        self.assertEqual(balance_service.get_derived_fiat_balance(customer), 2_500_000)
        self.assertEqual(
            frappe.db.count(
                "Fiat Wallet Ledger",
                {
                    "reference_doctype": "Payment Gateway Transaction",
                    "reference_name": payment["name"],
                    "entry_type": "DEPOSIT",
                    "docstatus": 1,
                },
            ),
            1,
        )

    def test_amount_mismatch_fails_closed_without_credit(self):
        customer = make_customer()
        payment = payment_service.initiate_deposit(
            customer, amount_rial=1_000_000, idempotency_key=uref("PGI")
        )

        with self.assertRaises(PaymentError) as ctx:
            payment_service.verify_deposit(
                customer,
                payment=payment["name"],
                expected_amount_rial=1_000_000,
                simulated_amount_rial=900_000,
            )

        self.assertEqual(ctx.exception.code, "PAYMENT_AMOUNT_MISMATCH")
        self.assertEqual(
            frappe.db.get_value(
                "Payment Gateway Transaction", payment["name"], "status"
            ),
            "FAILED",
        )
        self.assertEqual(balance_service.get_derived_fiat_balance(customer), 0)
        self.assertEqual(
            frappe.db.count(
                "Risk Flag",
                {
                    "customer": customer,
                    "flag_type": "FRAUD",
                    "flag_status": "OPEN",
                },
            ),
            1,
        )

    def test_invalid_provider_verify_fails_closed_without_credit(self):
        customer = make_customer()
        payment = payment_service.initiate_deposit(
            customer, amount_rial=1_000_000, idempotency_key=uref("PGI")
        )

        with self.assertRaises(PaymentError) as ctx:
            payment_service.verify_deposit(
                customer,
                payment=payment["name"],
                expected_amount_rial=1_000_000,
                simulated_status="FAILED",
            )

        self.assertEqual(ctx.exception.code, "PAYMENT_VERIFY_FAILED")
        self.assertEqual(
            frappe.db.get_value(
                "Payment Gateway Transaction", payment["name"], "status"
            ),
            "FAILED",
        )
        self.assertEqual(balance_service.get_derived_fiat_balance(customer), 0)
        self.assertEqual(
            frappe.db.count(
                "Fiat Wallet Ledger",
                {
                    "reference_doctype": "Payment Gateway Transaction",
                    "reference_name": payment["name"],
                    "entry_type": "DEPOSIT",
                },
            ),
            0,
        )
