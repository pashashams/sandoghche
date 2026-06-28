# Copyright (c) 2026, Sandoghche
# Phase 6A — Price Engine (Service Layer, L2). Deterministic, backend-owned BUY
# quote calculation. Loads the latest Price Tick + System Config spread/markup +
# active Fee Rule, validates tradability / staleness / amount range, and computes
# the quote with the PURE integer math in price_math (no float, no Decimal).
#
# This module does NOT persist anything and does NOT move money — it returns a
# calculation dict. Persistence/ownership/readiness live in quote_service.
#
# FAIL CLOSED: any missing/stale price, non-tradable asset, out-of-range amount or
# bad input raises QuoteError with a canonical Foundation G code. A DISPLAY price
# (app_data_service.get_price_display) is allowed to be slightly stale; an
# EXECUTABLE quote is not — that is the whole distinction (docs 003 §1).

import frappe
from frappe.utils import add_to_date, get_datetime, now_datetime

from . import price_math
from . import quote_constants as qc
from .constants import GRAM_IN_BASE
from .exceptions import QuoteError

GOLD = "GOLD18"

_ASSET_FIELDS = [
    "asset_code", "base_unit", "base_unit_scale",
    "is_tradable", "is_active", "min_order_base", "max_order_base",
]
_FEE_FIELDS = [
    "name", "asset_code", "side", "fee_model", "fee_bps", "fee_flat_rial",
    "min_fee_rial", "max_fee_rial", "fee_basis", "valid_from", "valid_to",
]


def _config():
    return frappe.get_cached_doc("System Config")


def _cfg_int(cfg, field, default=0):
    """Read an int System Config value, tolerating a not-yet-migrated field."""
    return int(cfg.get(field) or default)


def _latest_tick(asset_code):
    rows = frappe.get_all(
        "Price Tick",
        filters={"asset_code": asset_code},
        fields=["name", "mid_price_per_gram_rial", "tick_datetime", "source"],
        order_by="tick_datetime desc",
        limit=1,
    )
    return rows[0] if rows else None


def _active_buy_fee_rule(asset_code, now):
    """The most specific active BUY/BOTH Fee Rule in its validity window, or None.
    Asset-specific rules win over global ones; ties break on the latest valid_from.
    No active rule → caller applies a zero fee (safe: never over-charges)."""
    rows = frappe.get_all(
        "Fee Rule",
        filters={"is_active": 1, "side": ["in", list(qc.BUY_FEE_SIDES)]},
        fields=_FEE_FIELDS,
        order_by="valid_from desc",
    )
    candidates = []
    for r in rows:
        if r.asset_code and r.asset_code != asset_code:
            continue
        if r.valid_from and get_datetime(r.valid_from) > now:
            continue
        if r.valid_to and get_datetime(r.valid_to) < now:
            continue
        candidates.append(r)
    if not candidates:
        return None
    candidates.sort(key=lambda r: (1 if r.asset_code else 0, str(r.valid_from or "")), reverse=True)
    return candidates[0]


def _require_amount(amount):
    """A positive integer (rial or µg). Anything else fails closed."""
    try:
        n = int(amount)
    except (TypeError, ValueError):
        raise QuoteError(qc.ERR_VALIDATION)
    if n <= 0:
        raise QuoteError(qc.ERR_VALIDATION)
    return n


def compute_buy_quote(asset_code, requested_kind, amount, now=None):
    """Deterministic BUY quote calculation. Returns a dict whose keys are exactly
    the Sandoghche Quote storable fields (so the caller can persist it directly).
    Raises QuoteError on any precondition failure (fail closed)."""
    now = now or now_datetime()

    if requested_kind not in (qc.KIND_FIAT, qc.KIND_ASSET):
        raise QuoteError(qc.ERR_VALIDATION)
    amount = _require_amount(amount)

    # 1) Asset must exist, be active and tradable.
    asset = frappe.db.get_value("Asset Product", asset_code, _ASSET_FIELDS, as_dict=True)
    if not asset:
        raise QuoteError(qc.ERR_ASSET_NOT_TRADABLE)
    if not asset.is_active or not asset.is_tradable:
        raise QuoteError(qc.ERR_ASSET_NOT_TRADABLE)

    cfg = _config()
    # 2) Emergency halt is a hard stop.
    if _cfg_int(cfg, "trading_halted"):
        raise QuoteError(qc.ERR_ASSET_NOT_TRADABLE)

    # 3) Latest tick must exist and be FRESH (executable quote ≠ display price).
    tick = _latest_tick(asset_code)
    if not tick:
        raise QuoteError(qc.ERR_PRICE_UNAVAILABLE)
    mid = int(tick.mid_price_per_gram_rial or 0)
    if mid <= 0 or not tick.tick_datetime:
        raise QuoteError(qc.ERR_PRICE_UNAVAILABLE)
    max_age = _cfg_int(cfg, "price_tick_ttl_seconds", qc.DEFAULT_TICK_MAX_AGE_SECONDS)
    age_seconds = (now - get_datetime(tick.tick_datetime)).total_seconds()
    if age_seconds < 0 or age_seconds > max_age:
        raise QuoteError(qc.ERR_PRICE_UNAVAILABLE)

    # 4) Directional BUY unit price (mid + spread + markup), frozen into the quote.
    spread_bps = _cfg_int(cfg, "spread_bps_buy")
    markup_flat = _cfg_int(cfg, "markup_flat_rial_per_gram")
    unit_price = price_math.buy_unit_price(mid, spread_bps, markup_flat)
    if unit_price <= 0:
        raise QuoteError(qc.ERR_PRICE_UNAVAILABLE)

    # 5) Fee parameters from the active Fee Rule (or zero).
    fee_rule = _active_buy_fee_rule(asset_code, now)
    fee_bps = int(fee_rule.fee_bps or 0) if fee_rule else 0
    fee_flat = int(fee_rule.fee_flat_rial or 0) if fee_rule else 0
    min_fee = int(fee_rule.min_fee_rial or 0) if fee_rule else 0
    max_fee = int(fee_rule.max_fee_rial or 0) if fee_rule else 0

    scale = int(asset.base_unit_scale or GRAM_IN_BASE)

    # 6) Compute by request kind (pure, integer-only, explicitly rounded).
    if requested_kind == qc.KIND_FIAT:
        calc = price_math.compute_buy_from_fiat(
            amount, unit_price, scale, fee_bps, fee_flat, min_fee, max_fee
        )
        requested_fiat, requested_asset = amount, 0
    else:
        calc = price_math.compute_buy_from_asset(
            amount, unit_price, scale, fee_bps, fee_flat, min_fee, max_fee
        )
        requested_fiat, requested_asset = 0, amount

    # 7) Resulting quantity must be positive and within the asset's order bounds.
    if calc["asset_base"] <= 0:
        raise QuoteError(qc.ERR_AMOUNT_OUT_OF_RANGE)
    if not price_math.within_range(calc["asset_base"], asset.min_order_base, asset.max_order_base):
        raise QuoteError(qc.ERR_AMOUNT_OUT_OF_RANGE)

    # 8) TTL + validity window.
    ttl = _cfg_int(cfg, "quote_ttl_seconds", qc.DEFAULT_QUOTE_TTL_SECONDS)
    valid_until = add_to_date(now, seconds=ttl)

    # 9) Tamper-evident provenance fingerprint over the canonical computed quote.
    fingerprint = price_math.quote_fingerprint({
        "asset_code": asset_code,
        "side": qc.SIDE_BUY,
        "requested_kind": requested_kind,
        "requested_fiat_rial": requested_fiat,
        "requested_asset_base": requested_asset,
        "mid_price_per_gram_rial": mid,
        "price_per_gram_rial": unit_price,
        "gross_fiat_rial": calc["gross_fiat_rial"],
        "fee_rial": calc["fee_rial"],
        "net_fiat_rial": calc["net_fiat_rial"],
        "asset_base": calc["asset_base"],
        "as_of": str(tick.tick_datetime),
        "ttl_seconds": ttl,
    })

    return {
        "asset_code": asset_code,
        "side": qc.SIDE_BUY,
        "requested_kind": requested_kind,
        "requested_fiat_rial": requested_fiat,
        "requested_asset_base": requested_asset,
        "price_per_gram_rial": unit_price,
        "mid_price_per_gram_rial": mid,
        "spread_bps_applied": spread_bps,
        "markup_flat_applied": markup_flat,
        "gross_fiat_rial": calc["gross_fiat_rial"],
        "fee_rial": calc["fee_rial"],
        "fee_bps_applied": fee_bps,
        "fee_flat_applied": fee_flat,
        "net_fiat_rial": calc["net_fiat_rial"],
        "asset_base": calc["asset_base"],
        "base_unit": asset.base_unit,
        "base_unit_scale": scale,
        "source_price_tick": tick.name,
        "fee_rule": fee_rule.name if fee_rule else None,
        "as_of": tick.tick_datetime,
        "valid_until": valid_until,
        "ttl_seconds": ttl,
        "quote_fingerprint": fingerprint,
    }
