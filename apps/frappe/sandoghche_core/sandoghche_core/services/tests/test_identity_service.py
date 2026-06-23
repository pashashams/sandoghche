# Copyright (c) 2026, Sandoghche
# P4 identity service tests: register-or-login, masked profile view, derived
# tier/risk, basic-field update, and actor scoping (RRF-19).

from frappe.tests.utils import FrappeTestCase

from sandoghche_core.services import identity_service
from sandoghche_core.services.exceptions import PermissionScopeError
from sandoghche_core.services.identity_constants import (
    KYC_UNVERIFIED,
    RISK_LOW,
    TIER_0,
)

from .helpers import rand_mobile


class TestIdentityService(FrappeTestCase):
    def test_register_or_login_is_idempotent_by_mobile(self):
        mobile = rand_mobile()
        a = identity_service.get_or_create_customer_by_mobile(mobile)
        b = identity_service.get_or_create_customer_by_mobile(mobile)
        self.assertEqual(a, b)

    def test_new_customer_defaults(self):
        c = identity_service.get_or_create_customer_by_mobile(rand_mobile())
        view = identity_service.profile_view(c)
        self.assertEqual(view["kyc_status"], KYC_UNVERIFIED)
        self.assertEqual(view["kyc_tier"], TIER_0)
        self.assertEqual(view["risk_level"], RISK_LOW)

    def test_profile_view_masks_mobile(self):
        mobile = rand_mobile()
        c = identity_service.get_or_create_customer_by_mobile(mobile)
        view = identity_service.profile_view(c)
        self.assertNotEqual(view["mobile_masked"], mobile)
        self.assertIn("•", view["mobile_masked"])
        self.assertTrue(view["mobile_masked"].endswith(mobile[-4:]))

    def test_update_basic_fields_only(self):
        c = identity_service.get_or_create_customer_by_mobile(rand_mobile())
        view = identity_service.update_profile(c, full_name="نام جدید", email="a@b.com")
        self.assertEqual(view["full_name"], "نام جدید")
        self.assertEqual(view["email"], "a@b.com")

    def test_update_cannot_change_mobile(self):
        mobile = rand_mobile()
        c = identity_service.get_or_create_customer_by_mobile(mobile)
        # mobile is not an updatable field; passing it is ignored.
        identity_service.update_profile(c, full_name="x", mobile="09120000000")
        view = identity_service.profile_view(c)
        self.assertTrue(view["mobile_masked"].endswith(mobile[-4:]))

    def test_actor_scope_denies_other_customer(self):
        a = identity_service.get_or_create_customer_by_mobile(rand_mobile())
        b = identity_service.get_or_create_customer_by_mobile(rand_mobile())
        with self.assertRaises(PermissionScopeError):
            identity_service.profile_view(a, customer=b)
        with self.assertRaises(PermissionScopeError):
            identity_service.update_profile(a, customer=b, full_name="x")
