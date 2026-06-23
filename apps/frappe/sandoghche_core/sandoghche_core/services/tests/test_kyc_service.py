# Copyright (c) 2026, Sandoghche
# P4 KYC service tests: PASS/FAIL/PENDING outcomes, status+tier, idempotency,
# already-verified guard, national-id validation, actor scoping.

import frappe
from frappe.tests.utils import FrappeTestCase

from sandoghche_core.services import identity_service, kyc_service
from sandoghche_core.services.exceptions import IdentityError, PermissionScopeError
from sandoghche_core.services.identity_constants import (
    ERR_KYC_ALREADY_VERIFIED,
    ERR_NATIONAL_ID_INVALID,
    KYC_PENDING,
    KYC_REJECTED,
    KYC_VERIFICATION,
    KYC_VERIFIED,
    TIER_0,
    TIER_1,
)
from sandoghche_core.services.providers.kyc_provider import MockKycProvider

from .helpers import rand_mobile


def _customer():
    return identity_service.get_or_create_customer_by_mobile(rand_mobile())


class TestKycService(FrappeTestCase):
    def test_submit_pass_verifies_and_lifts_to_tier_1(self):
        c = _customer()
        status = kyc_service.submit_kyc(c, "1234567890")
        self.assertEqual(status["kyc_status"], KYC_VERIFIED)
        self.assertEqual(status["kyc_tier"], TIER_1)

    def test_submit_fail_rejects(self):
        c = _customer()
        status = kyc_service.submit_kyc(c, MockKycProvider.FAIL_ID)
        self.assertEqual(status["kyc_status"], KYC_REJECTED)
        self.assertEqual(status["kyc_tier"], TIER_0)

    def test_submit_pending_review(self):
        c = _customer()
        status = kyc_service.submit_kyc(c, MockKycProvider.PENDING_ID)
        self.assertEqual(status["kyc_status"], KYC_PENDING)
        self.assertEqual(status["kyc_tier"], TIER_0)

    def test_already_verified_guard(self):
        c = _customer()
        kyc_service.submit_kyc(c, "1234567890")
        with self.assertRaises(IdentityError) as cm:
            kyc_service.submit_kyc(c, "1234567890")
        self.assertEqual(cm.exception.code, ERR_KYC_ALREADY_VERIFIED)

    def test_idempotent_no_duplicate_attempts(self):
        # Use the PENDING path so status doesn't become VERIFIED (which would
        # trip the already-verified guard before idempotency).
        c = _customer()
        kyc_service.submit_kyc(c, MockKycProvider.PENDING_ID)
        kyc_service.submit_kyc(c, MockKycProvider.PENDING_ID)
        count = frappe.db.count(KYC_VERIFICATION, {"customer": c})
        self.assertEqual(count, 1)

    def test_invalid_national_id(self):
        c = _customer()
        for bad in ("", "123", "abcdefghij", "12345678901"):
            with self.assertRaises(IdentityError) as cm:
                kyc_service.submit_kyc(c, bad)
            self.assertEqual(cm.exception.code, ERR_NATIONAL_ID_INVALID)

    def test_actor_scope(self):
        a = _customer()
        b = _customer()
        with self.assertRaises(PermissionScopeError):
            kyc_service.submit_kyc(a, "1234567890", customer=b)
        with self.assertRaises(PermissionScopeError):
            kyc_service.get_status(a, customer=b)
