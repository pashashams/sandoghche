# Copyright (c) 2026, Sandoghche
# P5A rial wallet deposit service. This composes DocTypes + PSP sandbox +
# ledger_service; it is the only wallet ingress business flow.

import uuid

import frappe
from frappe.utils import now_datetime

from . import audit_service, ledger_service, reconciliation_service
from .constants import MAX_KEY_LEN
from .exceptions import PaymentError, PermissionScopeError
from .identity_constants import CUSTOMER_PROFILE, ERR_FORBIDDEN, ERR_NOT_FOUND

PAYMENT_GATEWAY_TRANSACTION = "Payment Gateway Transaction"
FINAL_STATUSES = ("SUCCEEDED", "FAILED", "EXPIRED", "REFUNDED")


def _require_customer(actor):
    if not actor:
        raise PaymentError("UNAUTHENTICATED")
    if not frappe.db.exists(CUSTOMER_PROFILE, actor):
        raise PaymentError(ERR_NOT_FOUND)
    return actor


def _positive_int(value):
    if isinstance(value, bool) or value is None:
        raise PaymentError("AMOUNT_OUT_OF_RANGE")
    if isinstance(value, float):
        raise PaymentError("AMOUNT_OUT_OF_RANGE")
    try:
        amount = int(str(value).strip())
    except Exception:
        raise PaymentError("AMOUNT_OUT_OF_RANGE")
    if amount <= 0:
        raise PaymentError("AMOUNT_OUT_OF_RANGE")
    return amount


def _idempotency_key(value, prefix):
    key = str(value or "").strip() or "{0}:{1}".format(prefix, uuid.uuid4().hex)
    if len(key) > MAX_KEY_LEN:
        raise PaymentError("VALIDATION_ERROR")
    return key


def _payment_url(authority):
    return "sandbox://payment/{0}".format(authority) if authority else None


def _payment_view(doc, *, payment_url=None, idempotent_replay=False):
    return {
        "name": doc.name,
        "status": doc.status,
        "amount_rial": int(doc.amount_rial or 0),
        "gateway": doc.gateway,
        "authority": doc.authority,
        "reference_id": doc.ref_id or doc.authority,
        "verified_amount_rial": int(doc.verified_amount_rial or 0),
        "created_at": str(doc.initiated_at or doc.creation) if (doc.initiated_at or doc.creation) else None,
        "completed_at": str(doc.completed_at) if doc.completed_at else None,
        "payment_url": payment_url or _payment_url(doc.authority),
        "idempotent_replay": idempotent_replay,
    }


def _load_owned(actor, *, payment=None, authority=None):
    filters = None
    if payment:
        filters = {"name": payment}
    elif authority:
        filters = {"authority": authority}
    if not filters:
        raise PaymentError("VALIDATION_ERROR")

    name = frappe.db.get_value(PAYMENT_GATEWAY_TRANSACTION, filters, "name")
    if not name:
        raise PaymentError(ERR_NOT_FOUND)
    doc = frappe.get_doc(PAYMENT_GATEWAY_TRANSACTION, name)
    if doc.customer != actor:
        raise PermissionScopeError(ERR_FORBIDDEN)
    return doc


def initiate_deposit(actor, *, amount_rial, idempotency_key=None, ip=None):
    from .providers import get_psp_provider

    customer = _require_customer(actor)
    amount = _positive_int(amount_rial)
    key = _idempotency_key(idempotency_key, "PG_INIT")

    existing = frappe.db.get_value(
        PAYMENT_GATEWAY_TRANSACTION, {"idempotency_key": key}, "name"
    )
    if existing:
        doc = frappe.get_doc(PAYMENT_GATEWAY_TRANSACTION, existing)
        if doc.customer != customer:
            raise PermissionScopeError(ERR_FORBIDDEN)
        return _payment_view(doc, idempotent_replay=True)

    provider = get_psp_provider()
    doc = frappe.get_doc({
        "doctype": PAYMENT_GATEWAY_TRANSACTION,
        "customer": customer,
        "gateway": provider.name,
        "amount_rial": amount,
        "status": "INITIATED",
        "idempotency_key": key,
        "initiated_at": now_datetime(),
    })
    doc.flags.ignore_permissions = True

    frappe.db.savepoint("sdg_payment_init")
    try:
        doc.insert(ignore_permissions=True)
        outcome = provider.initiate_deposit(
            payment_name=doc.name,
            amount_rial=amount,
            customer=customer,
        )
        doc.gateway = outcome.get("gateway") or provider.name
        doc.authority = outcome.get("authority")
        doc.status = "PENDING"
        doc.save(ignore_permissions=True)
        audit_service.record(
            "PAYMENT_INITIATE",
            actor=actor,
            customer=customer,
            reference_doctype=PAYMENT_GATEWAY_TRANSACTION,
            reference_name=doc.name,
            payload={"amount_rial": amount, "gateway": doc.gateway},
            ip_address=ip,
        )
    except Exception:
        frappe.db.rollback(save_point="sdg_payment_init")
        existing = frappe.db.get_value(
            PAYMENT_GATEWAY_TRANSACTION, {"idempotency_key": key}, "name"
        )
        if existing:
            return _payment_view(
                frappe.get_doc(PAYMENT_GATEWAY_TRANSACTION, existing),
                idempotent_replay=True,
            )
        raise

    return _payment_view(doc, payment_url=outcome.get("payment_url"))


def _mark_failed(doc, *, actor, reason, payload, ip, error_code=None):
    doc.status = "FAILED"
    doc.completed_at = now_datetime()
    doc.flags.ignore_permissions = True
    doc.save(ignore_permissions=True)
    reconciliation_service.record_payment_discrepancy(
        actor=actor,
        customer=doc.customer,
        payment_name=doc.name,
        reason=reason,
        payload=payload,
        ip=ip,
    )
    if error_code:
        raise PaymentError(error_code)
    return _payment_view(doc)


def verify_deposit(
    actor,
    *,
    payment=None,
    authority=None,
    expected_amount_rial=None,
    simulated_status=None,
    simulated_amount_rial=None,
    ip=None,
):
    from .providers import get_psp_provider

    customer = _require_customer(actor)
    doc = _load_owned(customer, payment=payment, authority=authority)

    if doc.status in FINAL_STATUSES:
        return _payment_view(doc, idempotent_replay=True)

    expected = (
        _positive_int(expected_amount_rial)
        if expected_amount_rial is not None
        else int(doc.amount_rial or 0)
    )
    if expected != int(doc.amount_rial or 0):
        return _mark_failed(
            doc,
            actor=actor,
            reason="expected_amount_mismatch",
            payload={
                "expected_amount_rial": expected,
                "payment_amount_rial": int(doc.amount_rial or 0),
            },
            ip=ip,
            error_code="PAYMENT_AMOUNT_MISMATCH",
        )

    outcome = get_psp_provider().verify_deposit(
        authority=doc.authority,
        expected_amount_rial=int(doc.amount_rial or 0),
        simulated_status=simulated_status,
        simulated_amount_rial=simulated_amount_rial,
    )
    verified_amount = int(outcome.get("verified_amount_rial") or 0)
    doc.verified_amount_rial = verified_amount
    doc.ref_id = outcome.get("ref_id")

    if not outcome.get("verified"):
        return _mark_failed(
            doc,
            actor=actor,
            reason="provider_rejected",
            payload={
                "provider_status": outcome.get("status"),
                "verified_amount_rial": verified_amount,
            },
            ip=ip,
            error_code="PAYMENT_VERIFY_FAILED",
        )

    if verified_amount != int(doc.amount_rial or 0):
        return _mark_failed(
            doc,
            actor=actor,
            reason="verified_amount_mismatch",
            payload={
                "verified_amount_rial": verified_amount,
                "payment_amount_rial": int(doc.amount_rial or 0),
            },
            ip=ip,
            error_code="PAYMENT_AMOUNT_MISMATCH",
        )

    frappe.db.savepoint("sdg_payment_verify")
    try:
        doc.status = "SUCCEEDED"
        doc.completed_at = now_datetime()
        doc.flags.ignore_permissions = True
        doc.save(ignore_permissions=True)
        ledger_service.post_fiat_entry(
            customer=doc.customer,
            signed_amount=int(doc.amount_rial),
            entry_type="DEPOSIT",
            reference_doctype=PAYMENT_GATEWAY_TRANSACTION,
            reference_name=doc.name,
            idempotency_key="DEP:{0}".format(doc.name),
        )
        audit_service.record(
            "PAYMENT_VERIFY_SUCCEEDED",
            actor=actor,
            customer=doc.customer,
            reference_doctype=PAYMENT_GATEWAY_TRANSACTION,
            reference_name=doc.name,
            payload={
                "amount_rial": int(doc.amount_rial),
                "verified_amount_rial": verified_amount,
                "gateway": doc.gateway,
            },
            ip_address=ip,
        )
    except Exception:
        frappe.db.rollback(save_point="sdg_payment_verify")
        raise

    return _payment_view(doc)
