# Copyright (c) 2026, Sandoghche
# P4 bank account tests: add (PENDING + PAN masked), verify success/fail,
# tier-2 lift, list scoping, IBAN validation, cross-customer scope denial.

import frappe
from frappe.tests.utils import FrappeTestCase

from sandoghche_core.services import bank_account_service, identity_service, kyc_service
from sandoghche_core.services.exceptions import (
    IdentityError,
    PermissionScopeError,
    ProviderError,
)
from sandoghche_core.services.identity_constants import (
    BANK_PENDING,
    BANK_REJECTED,
    BANK_VERIFIED,
    ERR_IBAN_INVALID,
    TIER_1,
    TIER_2,
)

from .helpers import rand_mobile

GOOD_IBAN = "IR123456789012345678901234"
FAIL_IBAN = "IR120000000000000000000000"  # last 4 digits 0000 -> mock rejects
FULL_CARD = "6037991234567890"


def _customer():
    return identity_service.get_or_create_customer_by_mobile(rand_mobile())


def _verified_customer():
    c = _customer()
    kyc_service.submit_kyc(c, "1234567890")  # -> VERIFIED, TIER_1
    return c


class TestBankAccountService(FrappeTestCase):
    def test_add_is_pending_and_masks_pan(self):
        c = _customer()
        acc = bank_account_service.add_bank_account(
            c, iban=GOOD_IBAN, card_number=FULL_CARD,
            account_holder_name="کاربر", bank_name="ملت",
        )
        self.assertEqual(acc["status"], BANK_PENDING)
        # Full PAN is never stored — only the masked 6+4 form.
        stored = frappe.db.get_value("Bank Account", acc["name"], "card_number")
        self.assertNotEqual(stored, FULL_CARD)
        self.assertIn("•", stored)
        self.assertTrue(stored.endswith(FULL_CARD[-4:]))

    def test_verify_success_lifts_to_tier_2(self):
        c = _verified_customer()
        self.assertEqual(identity_service.derive_tier(c), TIER_1)
        acc = bank_account_service.add_bank_account(c, iban=GOOD_IBAN, account_holder_name="کاربر")
        out = bank_account_service.verify_bank_account(c, acc["name"])
        self.assertEqual(out["status"], BANK_VERIFIED)
        self.assertEqual(identity_service.derive_tier(c), TIER_2)

    def test_verify_failure_rejects(self):
        c = _verified_customer()
        acc = bank_account_service.add_bank_account(c, iban=FAIL_IBAN, account_holder_name="کاربر")
        with self.assertRaises(ProviderError):
            bank_account_service.verify_bank_account(c, acc["name"])
        self.assertEqual(
            frappe.db.get_value("Bank Account", acc["name"], "status"), BANK_REJECTED
        )

    def test_invalid_iban(self):
        c = _customer()
        with self.assertRaises(IdentityError) as cm:
            bank_account_service.add_bank_account(c, iban="NOTANIBAN")
        self.assertEqual(cm.exception.code, ERR_IBAN_INVALID)

    def test_list_is_scoped(self):
        c = _customer()
        bank_account_service.add_bank_account(c, iban=GOOD_IBAN, account_holder_name="x")
        other = _customer()
        bank_account_service.add_bank_account(other, iban=GOOD_IBAN, account_holder_name="y")
        mine = bank_account_service.list_bank_accounts(c)
        self.assertEqual(len(mine), 1)

    def test_cannot_verify_other_customers_account(self):
        owner = _verified_customer()
        acc = bank_account_service.add_bank_account(owner, iban=GOOD_IBAN, account_holder_name="x")
        attacker = _customer()
        with self.assertRaises(PermissionScopeError):
            bank_account_service.verify_bank_account(attacker, acc["name"])
