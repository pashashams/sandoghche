# Copyright (c) 2026, Sandoghche
# P4 device session tests: create, list (is_current), revoke, revoke-all-except,
# safe-metadata hashing, and cross-customer scope denial.

import frappe
from frappe.tests.utils import FrappeTestCase

from sandoghche_core.services import device_session_service, identity_service
from sandoghche_core.services.exceptions import PermissionScopeError
from sandoghche_core.services.identity_constants import (
    SESSION_ACTIVE,
    SESSION_REVOKED,
)

from .helpers import rand_mobile


def _customer():
    return identity_service.get_or_create_customer_by_mobile(rand_mobile())


class TestDeviceSessionService(FrappeTestCase):
    def test_create_and_list_marks_current(self):
        c = _customer()
        sid = device_session_service.create_session(c, user_agent="UA/1.0", ip="9.9.9.9")
        sessions = device_session_service.list_sessions(c, current_session=sid)
        self.assertEqual(len(sessions), 1)
        self.assertTrue(sessions[0]["is_current"])
        self.assertEqual(sessions[0]["status"], SESSION_ACTIVE)

    def test_metadata_is_hashed_not_raw(self):
        c = _customer()
        sid = device_session_service.create_session(
            c, user_agent="UA/1.0", ip="9.9.9.9", device_fingerprint="abc-123"
        )
        ip_stored, fp_stored = frappe.db.get_value(
            "Device Session", sid, ["ip_address", "device_fingerprint"]
        )
        self.assertNotEqual(ip_stored, "9.9.9.9")
        self.assertNotEqual(fp_stored, "abc-123")

    def test_revoke(self):
        c = _customer()
        sid = device_session_service.create_session(c, ip="9.9.9.9")
        device_session_service.revoke_session(c, sid)
        self.assertEqual(frappe.db.get_value("Device Session", sid, "status"), SESSION_REVOKED)

    def test_revoke_all_except_current(self):
        c = _customer()
        keep = device_session_service.create_session(c, ip="1.0.0.1")
        gone = device_session_service.create_session(c, ip="1.0.0.2")
        out = device_session_service.revoke_all(c, except_session=keep)
        self.assertIn(gone, out["revoked"])
        self.assertNotIn(keep, out["revoked"])
        self.assertEqual(frappe.db.get_value("Device Session", keep, "status"), SESSION_ACTIVE)

    def test_cannot_revoke_other_customers_session(self):
        owner = _customer()
        sid = device_session_service.create_session(owner, ip="1.0.0.1")
        attacker = _customer()
        with self.assertRaises(PermissionScopeError):
            device_session_service.revoke_session(attacker, sid)
