# Copyright (c) 2026, Sandoghche
# P4 provider abstraction (Principle 8 / docs 005 §2). Interfaces live in the
# Service Layer (never in a DocType controller). The concrete adapter is chosen
# by System Config; P4 ships MOCK/sandbox adapters only — no real SMS/KYC/bank
# integration. Switching a provider is a config change, not a code change.

import frappe

from .otp_provider import MockOtpProvider
from .kyc_provider import MockKycProvider
from .bank_verification_provider import MockBankVerificationProvider
from .psp_provider import MockPspProvider


def _config(key, default):
    """Best-effort read of a System Config value; default if unavailable."""
    try:
        value = frappe.db.get_single_value("System Config", key)
    except Exception:
        value = None
    return value or default


def get_otp_provider():
    name = _config("otp_provider", "MOCK")
    # Only the mock adapter exists in P4; real adapters arrive later.
    if name and name.upper() != "MOCK":
        frappe.logger("sandoghche").info(
            "otp_provider '%s' not available in P4; using MOCK", name
        )
    return MockOtpProvider()


def get_kyc_provider():
    name = _config("kyc_provider", "MOCK")
    if name and name.upper() != "MOCK":
        frappe.logger("sandoghche").info(
            "kyc_provider '%s' not available in P4; using MOCK", name
        )
    return MockKycProvider()


def get_bank_verification_provider():
    name = _config("bank_verification_provider", "MOCK")
    if name and name.upper() != "MOCK":
        frappe.logger("sandoghche").info(
            "bank_verification_provider '%s' not available in P4; using MOCK", name
        )
    return MockBankVerificationProvider()


def get_psp_provider():
    name = _config("psp_provider", "SANDBOX")
    if name and name.upper() not in ("SANDBOX", "MOCK"):
        frappe.logger("sandoghche").info(
            "psp_provider '%s' not available in P5A; using SANDBOX", name
        )
    return MockPspProvider()
