# Copyright (c) 2026, Sandoghche
# P4 auth API (L3) — OTP login/register. Thin wrappers over the Service Layer.
# `FRAPPE_BASE_URL` lives only behind the BFF; these methods are reached by the
# BFF service identity, never the browser directly (docs 006).

import frappe

from sandoghche_core.services import (
    device_session_service,
    identity_service,
    kyc_service,
    otp_service,
)
from . import _envelope as env


@frappe.whitelist(allow_guest=True)
def request_otp(mobile=None):
    """Request an OTP for a mobile. Rate-limited. The code is returned only in
    developer_mode (mock delivery); production never echoes it."""
    def handler():
        result = otp_service.request_otp(mobile, ip=env.client_ip())
        data = {"mobile": result["mobile"], "expires_in": result["expires_in"]}
        if frappe.conf.get("developer_mode"):
            data["dev_code"] = result["code"]
        return data

    return env.run(handler)


@frappe.whitelist(allow_guest=True)
def verify_otp(mobile=None, code=None, user_agent=None, device_fingerprint=None):
    """Verify an OTP, register-or-login the customer, open a device session, and
    return the actor (customer), masked profile, KYC status and session id."""
    def handler():
        otp_service.verify_otp(mobile, code, ip=env.client_ip())
        normalized = otp_service.normalize_mobile(mobile)
        customer = identity_service.get_or_create_customer_by_mobile(normalized)
        session_id = device_session_service.create_session(
            customer, user_agent=user_agent, ip=env.client_ip(),
            device_fingerprint=device_fingerprint,
        )
        return {
            "customer": customer,
            "session_id": session_id,
            "profile": identity_service.profile_view(customer),
            "kyc": kyc_service.get_status(customer),
        }

    return env.run(handler)


@frappe.whitelist()
def logout(session_id=None):
    """Revoke the current device session (BFF also clears its cookie)."""
    actor = env.actor_from_request()

    def handler():
        if session_id:
            device_session_service.revoke_session(actor, session_id, ip=env.client_ip())
        return {"logged_out": True}

    return env.run(handler)
