# Copyright (c) 2026, Sandoghche
# Phase 5B app-data read service (L2). READ-ONLY: it never posts, mutates a
# ledger, or moves money. Every function is scoped to ONE customer (the actor
# mapped by the BFF, RRF-19) and returns explicit, frontend-safe field subsets —
# NEVER a raw Frappe document, and never an internal field (idempotency keys,
# balance_after caches, lock tokens, reviewer/approver users, reversal links).
#
# The BFF (server-only, service token) passes X-Sandoghche-Actor; the browser can
# neither reach Frappe nor set that header, so the actor is trusted server-side.
# A caller can only ever read its own records: every query filters customer=actor.

import frappe

from . import balance_service, identity_service, kyc_service
from .constants import ASSET_LEDGER, FIAT_LEDGER, RIAL
from .exceptions import PermissionScopeError
from .identity_constants import CUSTOMER_PROFILE, ERR_FORBIDDEN

# Single tradable asset in the MVP (mirrors the frontend AssetCode union).
GOLD = "GOLD18"

# Safe page sizes — lists are always bounded and newest-first (no unbounded reads).
RECENT_LIMIT = 10
DEFAULT_LIST_LIMIT = 50
MAX_LIST_LIMIT = 100

# Canonical transaction filters (mirror the frontend TransactionFilter union).
TX_FILTERS = ("DEPOSIT", "WITHDRAWAL", "BUY", "SELL", "FEE", "REVERSAL", "ADJUSTMENT")

# entry_type -> canonical filter (enum codes only; Persian labels stay frontend).
_ENTRY_TO_FILTER = {
    "DEPOSIT": "DEPOSIT",
    "WITHDRAWAL": "WITHDRAWAL",
    "WITHDRAWAL_HOLD": "WITHDRAWAL",
    "TRADE_BUY_DEBIT": "BUY",
    "TRADE_BUY_CREDIT": "BUY",
    "TRADE_SELL_CREDIT": "SELL",
    "TRADE_SELL_DEBIT": "SELL",
    "FEE": "FEE",
    "REVERSAL": "REVERSAL",
    "ADJUSTMENT": "ADJUSTMENT",
}
# Inverse: filter -> entry_types to query (whitelist-validated).
_FILTER_TO_ENTRIES = {}
for _et, _f in _ENTRY_TO_FILTER.items():
    _FILTER_TO_ENTRIES.setdefault(_f, []).append(_et)


# ── Ownership / fail-closed ──────────────────────────────────────────────────


def _require_customer(actor):
    """Fail closed: the actor must resolve to an existing Customer Profile.
    No actor (guest) or unknown customer → FORBIDDEN, never any data."""
    if not actor or not frappe.db.exists(CUSTOMER_PROFILE, actor):
        raise PermissionScopeError(ERR_FORBIDDEN)
    return actor


def _clamp_limit(limit, default=DEFAULT_LIST_LIMIT):
    try:
        n = int(limit) if limit is not None else default
    except (TypeError, ValueError):
        return default
    return max(1, min(n, MAX_LIST_LIMIT))


# ── Serializers (explicit fields only) ───────────────────────────────────────


def _asset_product_view(asset_code=GOLD):
    d = frappe.db.get_value(
        "Asset Product", asset_code,
        ["asset_code", "display_name", "base_unit", "base_unit_scale", "is_tradable"],
        as_dict=True,
    )
    if not d:
        return None
    return {
        "asset_code": d.asset_code,
        "display_name": d.display_name,
        "base_unit": d.base_unit,
        "base_unit_scale": int(d.base_unit_scale or 0),
        "is_tradable": bool(d.is_tradable),
    }


def _asset_balance(customer, asset_code=GOLD):
    return {
        "asset_code": asset_code,
        "derived_base": balance_service.get_derived_asset_balance(customer, asset_code),
        "spendable_base": balance_service.get_spendable_balance(customer, asset_code),
    }


def _wallet_summary(customer):
    return {
        "asset_code": RIAL,
        "derived_rial": balance_service.get_derived_fiat_balance(customer),
        "spendable_rial": balance_service.get_spendable_balance(customer, RIAL),
    }


def _payment_view(d):
    return {
        "name": d.name,
        "status": d.status,
        "amount_rial": int(d.amount_rial or 0),
        "gateway": d.gateway,
        "reference_id": d.ref_id,
        "created_at": str(d.initiated_at or d.creation) if (d.initiated_at or d.creation) else None,
    }


def _list_payments(customer, limit=RECENT_LIMIT):
    rows = frappe.get_all(
        "Payment Gateway Transaction",
        filters={"customer": customer},
        fields=["name", "status", "amount_rial", "gateway", "ref_id", "initiated_at", "creation"],
        order_by="creation desc",
        limit=limit,
    )
    return [_payment_view(r) for r in rows]


def _mask_iban(iban):
    if not iban or len(iban) < 8:
        return iban
    return iban[:2] + "•" * 16 + iban[-4:]


def _withdrawal_view(d):
    iban = frappe.db.get_value("Bank Account", d.bank_account, "iban") if d.bank_account else None
    return {
        "name": d.name,
        "status": d.status,
        "amount_rial": int(d.amount_rial or 0),
        "bank_masked": _mask_iban(iban),
        "created_at": str(d.creation) if d.creation else None,
    }


def _list_withdrawals(customer, limit=RECENT_LIMIT):
    rows = frappe.get_all(
        "Withdrawal Request",
        filters={"customer": customer},
        fields=["name", "status", "amount_rial", "bank_account", "creation"],
        order_by="creation desc",
        limit=limit,
    )
    return [_withdrawal_view(r) for r in rows]


def _order_view(d):
    price_per_gram = 0
    if d.price_snapshot:
        price_per_gram = frappe.db.get_value(
            "Price Snapshot", d.price_snapshot, "price_per_gram_rial"
        ) or 0
    return {
        "name": d.name,
        "side": d.side,
        "status": d.status,
        "asset_code": d.asset_code,
        "gross_fiat_rial": int(d.gross_fiat_rial or d.fiat_amount_rial or 0),
        "fee_rial": int(d.fee_amount_rial or 0),
        "net_asset_base": int(d.net_asset_base or d.asset_amount_base or 0),
        "price_per_gram_rial": int(price_per_gram or 0),
        "created_at": str(d.creation) if d.creation else None,
        "settled_at": str(d.settled_at) if d.settled_at else None,
    }


def list_orders(actor, limit=DEFAULT_LIST_LIMIT):
    """The actor's trade orders, newest first. Empty list if none."""
    customer = _require_customer(actor)
    rows = frappe.get_all(
        "Trade Order",
        filters={"customer": customer},
        fields=[
            "name", "side", "status", "asset_code", "gross_fiat_rial",
            "fiat_amount_rial", "fee_amount_rial", "net_asset_base",
            "asset_amount_base", "price_snapshot", "settled_at", "creation",
        ],
        order_by="creation desc",
        limit=_clamp_limit(limit),
    )
    return [_order_view(r) for r in rows]


def _tx_view(d, kind):
    """A ledger entry as a frontend-safe timeline item. Posted entries are final
    (docstatus=1), so status is always 'settled'. No idempotency/reversal/cache
    fields are ever included."""
    return {
        "id": d.name,
        "filter": _ENTRY_TO_FILTER.get(d.entry_type, "ADJUSTMENT"),
        "amount_kind": "RIAL" if kind == "FIAT" else d.asset_code,
        "signed_amount": int(d.signed_amount or 0),
        "status": "settled",
        "occurred_at": str(d.posting_datetime or d.creation) if (d.posting_datetime or d.creation) else None,
        "reference_id": d.reference_name or d.name,
        "has_receipt": True,
    }


def list_transactions(actor, tx_filter=None, limit=DEFAULT_LIST_LIMIT):
    """Unified ledger timeline (fiat + asset), newest first. `tx_filter` is
    whitelist-validated against TX_FILTERS; an unknown value is ignored (returns
    all) rather than allowing an arbitrary entry_type filter to escape."""
    customer = _require_customer(actor)
    n = _clamp_limit(limit)

    entry_types = None
    if tx_filter:
        if tx_filter not in TX_FILTERS:
            tx_filter = None  # ignore unknown filters; never trust raw input
        else:
            entry_types = _FILTER_TO_ENTRIES.get(tx_filter)

    ledger_fields = [
        "name", "entry_type", "asset_code", "signed_amount",
        "posting_datetime", "creation", "reference_name",
    ]

    def _query(doctype, kind):
        filters = {"customer": customer, "docstatus": 1}
        if entry_types is not None:
            filters["entry_type"] = ["in", entry_types]
        rows = frappe.get_all(
            doctype, filters=filters, fields=ledger_fields,
            order_by="creation desc", limit=n,
        )
        return [_tx_view(r, kind) for r in rows]

    items = _query(FIAT_LEDGER, "FIAT") + _query(ASSET_LEDGER, "ASSET")
    items.sort(key=lambda x: x["occurred_at"] or "", reverse=True)
    return items[:n]


def get_wallet_summary(actor):
    """Wallet bundle for /app/wallet: derived balance + recent deposits/withdrawals."""
    customer = _require_customer(actor)
    return {
        "wallet": _wallet_summary(customer),
        "deposits": _list_payments(customer),
        "withdrawals": _list_withdrawals(customer),
    }


def get_assets(actor):
    """Assets bundle for /app/assets: product + holding + display price + BUY/SELL
    history. `history` is an empty array when the user has no trade entries."""
    customer = _require_customer(actor)
    history = [t for t in list_transactions(actor, limit=MAX_LIST_LIMIT)
               if t["filter"] in ("BUY", "SELL")]
    return {
        "asset": _asset_product_view(GOLD),
        "balance": _asset_balance(customer, GOLD),
        "price": get_price_display(GOLD),
        "history": history,
    }


# ── Display price (read-only; NOT a settlement quote) ─────────────────────────


def get_price_display(asset_code=GOLD):
    """A DISPLAY price derived from the latest admin Price Tick + System Config
    spread (presentation only — it never locks or creates a Price Snapshot). The
    settlement price engine is a later phase. Returns None when no tick exists, so
    the caller can render a controlled 'unavailable' state instead of a fake price."""
    tick = frappe.get_all(
        "Price Tick",
        filters={"asset_code": asset_code},
        fields=["mid_price_per_gram_rial", "tick_datetime", "source"],
        order_by="tick_datetime desc",
        limit=1,
    )
    if not tick:
        return None
    mid = int(tick[0].mid_price_per_gram_rial or 0)
    if mid <= 0:
        return None

    cfg = frappe.get_cached_doc("System Config")
    spread_buy = int(cfg.spread_bps_buy or 0)
    spread_sell = int(cfg.spread_bps_sell or 0)
    markup = int(cfg.markup_flat_rial_per_gram or 0)
    ttl = int(cfg.price_tick_ttl_seconds or 60)

    return {
        "asset_code": asset_code,
        "buy_per_gram_rial": mid + (mid * spread_buy) // 10000 + markup,
        "sell_per_gram_rial": mid - (mid * spread_sell) // 10000,
        "as_of": str(tick[0].tick_datetime) if tick[0].tick_datetime else None,
        "ttl_seconds": ttl,
        "source": tick[0].source,
    }


def get_price_snapshot(asset_code=GOLD):
    """Envelope-friendly wrapper: `{available, ...}` so the BFF can map a missing
    price to a controlled unavailable state rather than a fabricated zero."""
    price = get_price_display(asset_code)
    if not price:
        return {"available": False, "asset_code": asset_code}
    return {"available": True, **price}


# ── Dashboard (financial bundle only; identity is composed by the BFF) ────────


def get_dashboard(actor):
    """The financial half of /app/home. Identity (name/KYC/risk) is added by the
    BFF from the identity backend, so this returns only money/asset/activity data.
    All lists are bounded and scoped to the actor."""
    customer = _require_customer(actor)
    return {
        "wallet": _wallet_summary(customer),
        "asset": _asset_product_view(GOLD),
        "asset_balance": _asset_balance(customer, GOLD),
        "price": get_price_display(GOLD),
        "orders": list_orders(actor, limit=RECENT_LIMIT),
        "transactions": list_transactions(actor, limit=RECENT_LIMIT),
        "deposits": _list_payments(customer),
        "withdrawals": _list_withdrawals(customer),
    }


def get_kyc_status(actor):
    """Convenience pass-through (KYC already has its own endpoint; included so the
    app_data surface is self-contained for callers that want it)."""
    _require_customer(actor)
    return kyc_service.get_status(actor)


def get_profile_summary(actor):
    """Convenience pass-through to the masked profile view (already enforced self)."""
    _require_customer(actor)
    return identity_service.profile_view(actor)
