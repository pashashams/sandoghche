# Copyright (c) 2026, Sandoghche
# P4 OTP service tests: happy path, wrong code, expired, one-time replay,
# verify-attempt lockout, resend cooldown, request rate-limit, mobile validation.
# OTP lives in frappe.cache (not rolled back by the test transaction), so every
# test uses a unique mobile.

import frappe
from frappe.tests.utils import FrappeTestCase

from sandoghche_core.services import otp_service
from sandoghche_core.services.exceptions import OtpError
from sandoghche_core.services.identity_constants import (
    ERR_MOBILE_INVALID,
    ERR_OTP_COOLDOWN,
    ERR_OTP_EXPIRED,
    ERR_OTP_INVALID,
    ERR_OTP_TOO_MANY,
    OTP_CODE_KEY,
    OTP_RATE_MAX,
)

from .helpers import rand_mobile


def _clear_cooldown(mobile):
    frappe.cache().delete_value(OTP_CODE_KEY.format(mobile=mobile) + ":cooldown")


class TestOtpService(FrappeTestCase):
    def test_request_and_verify_happy_path(self):
        mobile = rand_mobile()
        res = otp_service.request_otp(mobile, ip="1.1.1.1")
        self.assertEqual(res["mobile"], mobile)
        self.assertTrue(otp_service.verify_otp(mobile, res["code"], ip="1.1.1.1"))

    def test_wrong_code(self):
        mobile = rand_mobile()
        otp_service.request_otp(mobile, ip="1.1.1.1")
        with self.assertRaises(OtpError) as cm:
            otp_service.verify_otp(mobile, "000001", ip="1.1.1.1")
        self.assertEqual(cm.exception.code, ERR_OTP_INVALID)

    def test_expired_or_missing_code(self):
        mobile = rand_mobile()  # never requested
        with self.assertRaises(OtpError) as cm:
            otp_service.verify_otp(mobile, "123456", ip="1.1.1.1")
        self.assertEqual(cm.exception.code, ERR_OTP_EXPIRED)

    def test_one_time_use_replay(self):
        mobile = rand_mobile()
        res = otp_service.request_otp(mobile, ip="1.1.1.1")
        self.assertTrue(otp_service.verify_otp(mobile, res["code"]))
        # Code is burned after success -> replay reads as expired.
        with self.assertRaises(OtpError) as cm:
            otp_service.verify_otp(mobile, res["code"])
        self.assertEqual(cm.exception.code, ERR_OTP_EXPIRED)

    def test_verify_attempt_lockout(self):
        mobile = rand_mobile()
        res = otp_service.request_otp(mobile, ip="1.1.1.1")
        for _ in range(5):
            with self.assertRaises(OtpError) as cm:
                otp_service.verify_otp(mobile, "999999")
            self.assertEqual(cm.exception.code, ERR_OTP_INVALID)
        # 6th attempt burns the code.
        with self.assertRaises(OtpError) as cm:
            otp_service.verify_otp(mobile, "999999")
        self.assertEqual(cm.exception.code, ERR_OTP_TOO_MANY)
        # Even the correct code no longer works.
        with self.assertRaises(OtpError) as cm:
            otp_service.verify_otp(mobile, res["code"])
        self.assertEqual(cm.exception.code, ERR_OTP_EXPIRED)

    def test_resend_cooldown(self):
        mobile = rand_mobile()
        otp_service.request_otp(mobile, ip="1.1.1.1")
        with self.assertRaises(OtpError) as cm:
            otp_service.request_otp(mobile, ip="1.1.1.1")
        self.assertEqual(cm.exception.code, ERR_OTP_COOLDOWN)

    def test_request_rate_limited(self):
        mobile = rand_mobile()
        for _ in range(OTP_RATE_MAX):
            otp_service.request_otp(mobile, ip="2.2.2.2")
            _clear_cooldown(mobile)  # simulate cooldown elapsing
        with self.assertRaises(OtpError) as cm:
            otp_service.request_otp(mobile, ip="2.2.2.2")
        self.assertEqual(cm.exception.code, ERR_OTP_TOO_MANY)

    def test_invalid_mobile(self):
        for bad in ("", "12345", "08123456789", "0912"):
            with self.assertRaises(OtpError) as cm:
                otp_service.request_otp(bad, ip="1.1.1.1")
            self.assertEqual(cm.exception.code, ERR_MOBILE_INVALID)

    def test_mobile_normalization(self):
        self.assertEqual(otp_service.normalize_mobile("+989121234567"), "09121234567")
        self.assertEqual(otp_service.normalize_mobile("00989121234567"), "09121234567")
        self.assertEqual(otp_service.normalize_mobile(" 09121234567 "), "09121234567")
