# Copyright (c) 2026, Sandoghche
# P4 device session service (docs 005 §3, RRF-09). Tracks ACTIVE/EXPIRED/REVOKED
# sessions with SAFE metadata only — IP and device fingerprint are HASHED, the
# user agent is stored truncated. No invasive fingerprinting. Scoped by actor.

import hashlib

import frappe
from frappe.utils import add_to_date, now_datetime

from . import audit_service, identity_service
from .exceptions import IdentityError, PermissionScopeError
from .identity_constants import (
    DEVICE_SESSION,
    ERR_FORBIDDEN,
    ERR_NOT_FOUND,
    SESSION_ACTIVE,
    SESSION_REVOKED,
    SESSION_TTL_SECONDS,
)

_UA_MAX = 255


def _hash(value):
    if not value:
        return None
    return hashlib.sha256(str(value).encode()).hexdigest()[:32]


def create_session(customer, user_agent=None, ip=None, device_fingerprint=None):
    """Create an ACTIVE device session storing only hashed/truncated metadata."""
    doc = frappe.get_doc({
        "doctype": DEVICE_SESSION,
        "customer": customer,
        "device_fingerprint": _hash(device_fingerprint),
        "user_agent": (user_agent or "")[:_UA_MAX] or None,
        "ip_address": _hash(ip),  # stored hashed (docs 005 §5)
        "status": SESSION_ACTIVE,
        "last_seen_at": now_datetime(),
        "expires_at": add_to_date(now_datetime(), seconds=SESSION_TTL_SECONDS),
    })
    doc.flags.ignore_permissions = True
    doc.insert(ignore_permissions=True)
    audit_service.record(
        "DEVICE_SESSION_CREATE", actor=customer, customer=customer,
        reference_doctype=DEVICE_SESSION, reference_name=doc.name,
    )
    return doc.name


def _session_view(doc, current_session=None):
    return {
        "name": doc.name,
        "user_agent": doc.user_agent,
        "status": doc.status,
        "last_seen_at": str(doc.last_seen_at) if doc.last_seen_at else None,
        "expires_at": str(doc.expires_at) if doc.expires_at else None,
        "is_current": doc.name == current_session,
    }


def list_sessions(actor, current_session=None, customer=None):
    """List the actor's own sessions (hashed metadata is not exposed)."""
    customer = customer or actor
    identity_service._require_self(actor, customer)
    names = frappe.get_all(
        DEVICE_SESSION, filters={"customer": customer},
        pluck="name", order_by="last_seen_at desc",
    )
    return [_session_view(frappe.get_doc(DEVICE_SESSION, n), current_session) for n in names]


def touch(session_id):
    """Update last_seen for an active session (best-effort)."""
    if session_id and frappe.db.exists(DEVICE_SESSION, session_id):
        frappe.db.set_value(DEVICE_SESSION, session_id, "last_seen_at", now_datetime())


def revoke_session(actor, session_id, ip=None):
    """Revoke one of the actor's sessions."""
    owner = frappe.db.get_value(DEVICE_SESSION, session_id, "customer")
    if not owner:
        raise IdentityError(ERR_NOT_FOUND)
    if owner != actor:
        raise PermissionScopeError(ERR_FORBIDDEN)
    frappe.db.set_value(DEVICE_SESSION, session_id, "status", SESSION_REVOKED)
    audit_service.record(
        "DEVICE_SESSION_REVOKE", actor=actor, customer=actor,
        reference_doctype=DEVICE_SESSION, reference_name=session_id, ip_address=ip,
    )
    return {"name": session_id, "status": SESSION_REVOKED}


def revoke_all(actor, except_session=None, ip=None):
    """Revoke all the actor's active sessions except an optional current one
    (step-up 'sign out everywhere'; docs 005 §3)."""
    names = frappe.get_all(
        DEVICE_SESSION,
        filters={"customer": actor, "status": SESSION_ACTIVE},
        pluck="name",
    )
    revoked = []
    for name in names:
        if name == except_session:
            continue
        frappe.db.set_value(DEVICE_SESSION, name, "status", SESSION_REVOKED)
        revoked.append(name)
    audit_service.record(
        "DEVICE_SESSION_REVOKE_ALL", actor=actor, customer=actor,
        reference_doctype=DEVICE_SESSION, payload={"count": len(revoked)}, ip_address=ip,
    )
    return {"revoked": revoked, "count": len(revoked)}
