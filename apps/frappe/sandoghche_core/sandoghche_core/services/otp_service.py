# Copyright (c) 2026, Sandoghche
# P4 OTP service (docs 005 §3). 6-digit, ~2 min TTL, one-time, rate-limited.
# The code is stored HASHED in frappe.cache (Redis), never in a DocType and
# never in plaintext. Generation/storage/limits live here; SMS delivery is the
# provider's job. No financial logic.

import hashlib
import hmac
import re
import secrets

import frappe

from . import audit_service
from .exceptions import OtpError
from .identity_constants import (
    ERR_MOBILE_INVALID,
    ERR_OTP_COOLDOWN,
    ERR_OTP_EXPIRED,
    ERR_OTP_INVALID,
    ERR_OTP_TOO_MANY,
    OTP_ATTEMPTS_KEY,
    OTP_CODE_KEY,
    OTP_LENGTH,
    OTP_MAX_VERIFY_ATTEMPTS,
    OTP_RATE_KEY,
    OTP_RATE_MAX,
    OTP_RATE_WINDOW_SECONDS,
    OTP_RESEND_COOLDOWN_SECONDS,
    OTP_TTL_SECONDS,
)

_MOBILE_RE = re.compile(r"^09\d{9}$")


def normalize_mobile(mobile):
    """Normalize to 09XXXXXXXXX. Raises OtpError(MOBILE_INVALID) if not valid."""
    if not mobile:
        raise OtpError(ERR_MOBILE_INVALID)
    m = str(mobile).strip()
    # Convert common forms (+98/0098/98) to local 0XXXXXXXXXX.
    m = re.sub(r"^(\+98|0098|98)", "0", m)
    if not m.startswith("0") and len(m) == 10:
        m = "0" + m
    if not _MOBILE_RE.match(m):
        raise OtpError(ERR_MOBILE_INVALID)
    return m


def _secret():
    # Site-specific server secret; never leaves the server.
    return (frappe.local.conf.get("secret_key") or frappe.local.site or "dev") + ":otp"


def _hash(mobile, code):
    return hmac.new(_secret().encode(), (mobile + ":" + code).encode(), hashlib.sha256).hexdigest()


def _cache():
    return frappe.cache()


def _cset(key, val, ttl):
    """Set a TTL'd cache value and drop the stale in-process copy. frappe's
    get_value populates frappe.local.cache, but set_value(expires_in_sec=…) does
    NOT refresh it — so a later get within the SAME request would read a stale
    value. Each OTP call is its own request in production, but counters are
    read-modify-written, so we invalidate the local copy to stay correct under
    any caller (and under the test harness)."""
    cache = _cache()
    cache.set_value(key, val, expires_in_sec=ttl)
    # frappe.local.cache is keyed by the site-prefixed make_key form, not the raw
    # key — drop that entry so the next get_value reads the fresh redis value.
    try:
        frappe.local.cache.pop(cache.make_key(key), None)
    except Exception:
        pass


def _rate_window(mobile, ip):
    key = OTP_RATE_KEY.format(mobile=mobile, ip=ip or "unknown")
    count = _cache().get_value(key) or 0
    return key, int(count)


def request_otp(mobile, ip=None):
    """Generate, store (hashed) and 'send' an OTP. Enforces resend cooldown and a
    per (mobile, ip) request window. Returns a dict with the provider ref and the
    code (the code is only meant to be surfaced in dev/mock; the API wrapper hides
    it outside developer_mode)."""
    from .providers import get_otp_provider

    mobile = normalize_mobile(mobile)
    cache = _cache()

    # Resend cooldown.
    cooldown_key = OTP_CODE_KEY.format(mobile=mobile) + ":cooldown"
    if cache.get_value(cooldown_key):
        raise OtpError(ERR_OTP_COOLDOWN)

    # Per-window request rate limit.
    rate_key, count = _rate_window(mobile, ip)
    if count >= OTP_RATE_MAX:
        raise OtpError(ERR_OTP_TOO_MANY)
    _cset(rate_key, count + 1, OTP_RATE_WINDOW_SECONDS)

    # Generate + store hashed, reset attempts, set cooldown.
    code = "".join(secrets.choice("0123456789") for _ in range(OTP_LENGTH))
    _cset(OTP_CODE_KEY.format(mobile=mobile), _hash(mobile, code), OTP_TTL_SECONDS)
    _cset(OTP_ATTEMPTS_KEY.format(mobile=mobile), 0, OTP_TTL_SECONDS)
    _cset(cooldown_key, 1, OTP_RESEND_COOLDOWN_SECONDS)

    delivery = get_otp_provider().send_otp(mobile, code)

    audit_service.record(
        "OTP_REQUEST", actor=mobile,
        reference_doctype="Customer Profile",
        payload={"provider_reference": delivery.get("provider_reference")},
        ip_address=ip,
    )

    return {
        "mobile": mobile,
        "expires_in": OTP_TTL_SECONDS,
        "provider_reference": delivery.get("provider_reference"),
        "code": code,  # dev/mock only — API hides this outside developer_mode
    }


def verify_otp(mobile, code, ip=None):
    """Verify a code. Burns the code on success or after too many attempts.
    Raises OtpError on expired / invalid / too-many. Returns True on success."""
    mobile = normalize_mobile(mobile)
    cache = _cache()
    code_key = OTP_CODE_KEY.format(mobile=mobile)
    attempts_key = OTP_ATTEMPTS_KEY.format(mobile=mobile)

    stored = cache.get_value(code_key)
    if not stored:
        raise OtpError(ERR_OTP_EXPIRED)

    attempts = int(cache.get_value(attempts_key) or 0) + 1
    if attempts > OTP_MAX_VERIFY_ATTEMPTS:
        cache.delete_value(code_key)
        cache.delete_value(attempts_key)
        raise OtpError(ERR_OTP_TOO_MANY)

    if not hmac.compare_digest(str(stored), _hash(mobile, str(code or "").strip())):
        _cset(attempts_key, attempts, OTP_TTL_SECONDS)
        raise OtpError(ERR_OTP_INVALID)

    # Success — one-time use: burn it.
    cache.delete_value(code_key)
    cache.delete_value(attempts_key)
    return True
