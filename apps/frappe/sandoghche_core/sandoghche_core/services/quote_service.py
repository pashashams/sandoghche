# Copyright (c) 2026, Sandoghche
# Phase 6A — Quote service (Service Layer, L2). Owns the Sandoghche Quote lifecycle
# on top of the deterministic price_engine: create / read / cancel, with ownership
# scoping (RRF-19), expiry, and KYC/wallet readiness.
#
# HARD GUARANTEES (this whole phase): a quote NEVER creates a Trade Order, NEVER
# posts a ledger entry, NEVER moves wallet/asset balance, NEVER creates a Price
# Snapshot. It is a customer-owned PREVIEW with a short TTL. `can_continue` is
# always False here — placing an order is a later phase.
#
# Every read is scoped to the actor: a customer can only ever see its own quotes.
# The serializer returns an explicit, frontend-safe field subset — no internal
# fields (idempotency_key, created_actor, source_price_tick, fee_rule, mid/spread
# internals) ever leave this layer.

import frappe
from frappe.utils import get_datetime, now_datetime

from . import balance_service, price_engine
from . import quote_constants as qc
from .constants import RIAL
from .exceptions import QuoteError
from .identity_constants import CUSTOMER_PROFILE, ERR_FORBIDDEN, KYC_VERIFIED
from .exceptions import PermissionScopeError


# ── Ownership / fail-closed ──────────────────────────────────────────────────


def _require_customer(actor):
    """The actor must resolve to an existing Customer Profile, else FORBIDDEN."""
    if not actor or not frappe.db.exists(CUSTOMER_PROFILE, actor):
        raise PermissionScopeError(ERR_FORBIDDEN)
    return actor


def _owned_quote(customer, quote_id):
    """Load a quote that BELONGS to `customer`. A missing quote OR another
    customer's quote both raise NOT_FOUND (no cross-customer existence leak)."""
    if not quote_id or not frappe.db.exists(qc.QUOTE, quote_id):
        raise QuoteError(qc.ERR_NOT_FOUND)
    doc = frappe.get_doc(qc.QUOTE, quote_id)
    if doc.customer != customer:
        raise QuoteError(qc.ERR_NOT_FOUND)
    return doc


def _expire_if_due(doc):
    """Mark an ACTIVE-but-past-valid_until quote EXPIRED (persisted for audit).
    The Sandoghche Quote is intentionally mutable (not under the immutability
    triggers), so this status transition is allowed."""
    if (
        doc.status == qc.QUOTE_ACTIVE
        and doc.valid_until
        and get_datetime(doc.valid_until) < now_datetime()
    ):
        doc.status = qc.QUOTE_EXPIRED
        doc.flags.ignore_permissions = True
        doc.save(ignore_permissions=True)


# ── Readiness (data, never an error — a preview is always allowed) ────────────


def _readiness(customer, gross_fiat_rial):
    kyc_status = frappe.db.get_value(CUSTOMER_PROFILE, customer, "kyc_status") or "UNVERIFIED"
    wallet_spendable = int(balance_service.get_spendable_balance(customer, RIAL))
    return {
        "kyc_status": kyc_status,
        "kyc_required": kyc_status != KYC_VERIFIED,
        "wallet_spendable_rial": wallet_spendable,
        "wallet_sufficient": wallet_spendable >= int(gross_fiat_rial or 0),
    }


# ── Serializer (explicit, frontend-safe fields only) ─────────────────────────


def _serialize(doc, customer, replay=False):
    """Customer-safe quote view. Recomputes the live status/countdown so an
    already-elapsed quote reads as EXPIRED even if not yet persisted."""
    now = now_datetime()
    status = doc.status
    expires_in = 0
    if doc.valid_until:
        delta = (get_datetime(doc.valid_until) - now).total_seconds()
        expires_in = max(0, int(delta))
        if status == qc.QUOTE_ACTIVE and delta < 0:
            status = qc.QUOTE_EXPIRED

    ready = _readiness(customer, doc.gross_fiat_rial)
    return {
        "quote_id": doc.name,
        "status": status,
        "asset_code": doc.asset_code,
        "side": doc.side,
        "requested_kind": doc.requested_kind,
        "requested_fiat_rial": int(doc.requested_fiat_rial or 0),
        "requested_asset_base": int(doc.requested_asset_base or 0),
        "price_per_gram_rial": int(doc.price_per_gram_rial or 0),
        "gross_fiat_rial": int(doc.gross_fiat_rial or 0),
        "fee_rial": int(doc.fee_rial or 0),
        "net_fiat_rial": int(doc.net_fiat_rial or 0),
        "asset_base": int(doc.asset_base or 0),
        "base_unit": doc.base_unit,
        "base_unit_scale": int(doc.base_unit_scale or 0),
        "as_of": str(doc.as_of) if doc.as_of else None,
        "valid_until": str(doc.valid_until) if doc.valid_until else None,
        "ttl_seconds": int(doc.ttl_seconds or 0),
        "expires_in_seconds": expires_in,
        "quote_fingerprint": doc.quote_fingerprint,
        # Readiness (data, not gating-by-error): a preview is always allowed.
        "kyc_status": ready["kyc_status"],
        "kyc_required": ready["kyc_required"],
        "wallet_spendable_rial": ready["wallet_spendable_rial"],
        "wallet_sufficient": ready["wallet_sufficient"],
        # P6A never enables ordering: placing an order is a later phase.
        "can_continue": False,
        "idempotent_replay": replay,
    }


# ── Public API ────────────────────────────────────────────────────────────────


def create_buy_quote(actor, asset_code=None, requested_kind=None, amount=None, idempotency_key=None):
    """Create (or idempotently replay) a BUY quote for the actor. Validates KYC
    ownership of the actor, computes the quote via the engine (fail closed on
    stale/missing price, bad asset, out-of-range amount), persists a Sandoghche
    Quote, and returns the safe view. Creates NOTHING else."""
    customer = _require_customer(actor)
    asset_code = asset_code or price_engine.GOLD

    key = str(idempotency_key)[:140] if idempotency_key else None
    if key:
        existing = frappe.db.get_value(
            qc.QUOTE, {"idempotency_key": key, "customer": customer}, "name"
        )
        if existing:
            doc = frappe.get_doc(qc.QUOTE, existing)
            _expire_if_due(doc)
            return _serialize(doc, customer, replay=True)

    calc = price_engine.compute_buy_quote(asset_code, requested_kind, amount, now=now_datetime())

    doc = frappe.get_doc({
        "doctype": qc.QUOTE,
        "customer": customer,
        "created_actor": customer,
        "status": qc.QUOTE_ACTIVE,
        "idempotency_key": key,
        **calc,
    })
    doc.flags.ignore_permissions = True
    doc.insert(ignore_permissions=True)
    return _serialize(doc, customer)


def get_quote(actor, quote_id=None):
    """Read one of the actor's own quotes. Another customer's quote is NOT_FOUND.
    An elapsed ACTIVE quote is marked EXPIRED before being returned."""
    customer = _require_customer(actor)
    doc = _owned_quote(customer, quote_id)
    _expire_if_due(doc)
    return _serialize(doc, customer)


def cancel_quote(actor, quote_id=None):
    """Cancel one of the actor's own ACTIVE quotes (ACTIVE → CANCELLED). An
    already-elapsed quote becomes EXPIRED instead. Idempotent for terminal states."""
    customer = _require_customer(actor)
    doc = _owned_quote(customer, quote_id)
    if doc.status == qc.QUOTE_ACTIVE:
        if doc.valid_until and get_datetime(doc.valid_until) < now_datetime():
            doc.status = qc.QUOTE_EXPIRED
        else:
            doc.status = qc.QUOTE_CANCELLED
        doc.flags.ignore_permissions = True
        doc.save(ignore_permissions=True)
    return _serialize(doc, customer)
