# Copyright (c) 2026, Sandoghche
# P4 API Layer (L3) helpers. Whitelisted methods are THIN: parse input, call the
# Service Layer, and return the canonical envelope (docs 006 §5). Raw tracebacks
# never reach the caller — unexpected errors are logged and returned as
# INTERNAL_ERROR. Error codes map to Persian (Foundation G + identity codes).

import uuid

import frappe

from sandoghche_core.services.exceptions import IdentityError
from sandoghche_core.services.identity_constants import IDENTITY_ERROR_FA

# Foundation G canonical messages (subset relevant to identity/onboarding).
FOUNDATION_ERROR_FA = {
    "UNAUTHENTICATED": "لطفاً ابتدا وارد شوید.",
    "CSRF_INVALID": "نشست شما نامعتبر است؛ صفحه را تازه کنید.",
    "KYC_TIER_REQUIRED": "برای این عملیات باید احراز هویت را تکمیل کنید.",
    "RISK_BLOCKED": "به دلیل بررسی‌های امنیتی، این عملیات موقتاً ممکن نیست.",
    "BANK_NOT_VERIFIED": "ابتدا یک حساب بانکی تأییدشده اضافه کنید.",
    "RATE_LIMITED": "تعداد درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.",
    "VALIDATION_ERROR": "اطلاعات ورودی نامعتبر است.",
    "INTERNAL_ERROR": "خطای غیرمنتظره‌ای رخ داد.",
    "FORBIDDEN": "به این منبع دسترسی ندارید.",
    # Price engine / quote lock (P6A) — canonical Foundation G codes.
    "AMOUNT_OUT_OF_RANGE": "مبلغ یا مقدار سفارش خارج از محدوده‌ی مجاز است.",
    "ASSET_NOT_TRADABLE": "خرید این دارایی در حال حاضر مقدور نیست.",
    "PRICE_SNAPSHOT_EXPIRED": "قیمت منقضی شده؛ لطفاً دوباره استعلام بگیرید.",
    "UPSTREAM_UNAVAILABLE": "قیمت لحظه‌ای در دسترس نیست؛ کمی بعد دوباره تلاش کنید.",
    "INSUFFICIENT_FIAT_BALANCE": "موجودی ریالی شما کافی نیست.",
    "INSUFFICIENT_ASSET_BALANCE": "موجودی طلای شما کافی نیست.",
    # Wallet PSP / withdrawal sandbox (P5A).
    "PAYMENT_VERIFY_FAILED": "تأیید پرداخت ناموفق بود؛ اگر مبلغی کسر شده باشد بررسی می‌شود.",
    "PAYMENT_AMOUNT_MISMATCH": "مبلغ تأییدشده با مبلغ درخواستی یکی نیست؛ پرداخت برای بررسی متوقف شد.",
    "PAYMENT_ALREADY_FINAL": "این پرداخت قبلاً نهایی شده است.",
}

ERROR_FA = {**FOUNDATION_ERROR_FA, **IDENTITY_ERROR_FA}


def _request_id():
    return "req_" + uuid.uuid4().hex[:16]


def ok(data, idempotent_replay=False):
    return {
        "ok": True,
        "data": data,
        "request_id": _request_id(),
        "meta": {"idempotent_replay": idempotent_replay},
    }


def fail(code, field=None, message=None):
    return {
        "ok": False,
        "error": {"code": code, "message": message or ERROR_FA.get(code, ERROR_FA["INTERNAL_ERROR"]), "field": field},
        "request_id": _request_id(),
    }


def actor_from_request():
    """The customer actor mapped by the BFF (RRF-19). None for guest endpoints."""
    try:
        return frappe.get_request_header("X-Sandoghche-Actor")
    except Exception:
        return None


def client_ip():
    try:
        return frappe.local.request_ip
    except Exception:
        return None


def run(handler):
    """Execute a service call and wrap the result/exception in an envelope."""
    try:
        return ok(handler())
    except IdentityError as e:
        # Carries a canonical code; safe to surface (mapped to Persian).
        return fail(getattr(e, "code", "VALIDATION_ERROR"))
    except frappe.ValidationError:
        # Generic validation failure — use the canonical message, not the raw one.
        return fail("VALIDATION_ERROR")
    except Exception:
        frappe.log_error(title="sandoghche.api.identity", message=frappe.get_traceback())
        return fail("INTERNAL_ERROR")
