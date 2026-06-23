# Copyright (c) 2026, Sandoghche
# P4 permission tests (RRF-19): every identity service is actor-scoped — a
# customer can only ever read/act on its own resources. Frappe applies no User
# Permission here (all calls arrive as Service Account); scope is the actor.

from frappe.tests.utils import FrappeTestCase

from sandoghche_core.services import (
    bank_account_service,
    device_session_service,
    identity_service,
    kyc_service,
)
from sandoghche_core.services.exceptions import PermissionScopeError

from .helpers import rand_mobile

GOOD_IBAN = "IR123456789012345678901234"


def _customer():
    return identity_service.get_or_create_customer_by_mobile(rand_mobile())


class TestIdentityPermissions(FrappeTestCase):
    def setUp(self):
        self.alice = _customer()
        self.bob = _customer()

    def test_profile_scope(self):
        with self.assertRaises(PermissionScopeError):
            identity_service.profile_view(self.alice, customer=self.bob)

    def test_profile_update_scope(self):
        with self.assertRaises(PermissionScopeError):
            identity_service.update_profile(self.alice, customer=self.bob, full_name="x")

    def test_kyc_scope(self):
        with self.assertRaises(PermissionScopeError):
            kyc_service.get_status(self.alice, customer=self.bob)
        with self.assertRaises(PermissionScopeError):
            kyc_service.submit_kyc(self.alice, "1234567890", customer=self.bob)

    def test_bank_list_scope(self):
        with self.assertRaises(PermissionScopeError):
            bank_account_service.list_bank_accounts(self.alice, customer=self.bob)

    def test_bank_verify_scope(self):
        acc = bank_account_service.add_bank_account(self.bob, iban=GOOD_IBAN, account_holder_name="b")
        with self.assertRaises(PermissionScopeError):
            bank_account_service.verify_bank_account(self.alice, acc["name"])

    def test_device_session_scope(self):
        sid = device_session_service.create_session(self.bob, ip="1.0.0.1")
        with self.assertRaises(PermissionScopeError):
            device_session_service.list_sessions(self.alice, customer=self.bob)
        with self.assertRaises(PermissionScopeError):
            device_session_service.revoke_session(self.alice, sid)
