# Copyright (c) 2026, Sandoghche
# Phase 6A — PURE price/quote arithmetic. NO Frappe / DB / I/O dependency: this
# module is stdlib-only and deterministic, so it is unit-testable in isolation
# (test_price_math.py) and reused by the Frappe-aware price_engine.
#
# Money/asset are ALWAYS integers in base units (rial, micro-gram). No float is
# ever used for value. Rounding follows the canonical contract (Foundation §C):
#   • rial → gold (BUY)            : FLOOR   (platform-favoured; residual stays in wallet)
#   • gold → rial (BUY-by-asset)   : CEIL    (platform-favoured; never under-charge)
#   • fee                          : ROUND_HALF_UP → integer rial
#   • buy unit price from mid      : FLOOR on the spread component (docs 003 §3)

import hashlib
import json

BPS_DENOM = 10_000


# ── Primitive rounding (integer-only; inputs are non-negative) ────────────────


def _round_half_up_div(numerator, denom):
    """ROUND_HALF_UP for non-negative integers: floor((n + denom/2) / denom)."""
    return (numerator + denom // 2) // denom


def buy_unit_price(mid_per_gram_rial, spread_bps_buy, markup_flat_rial):
    """Directional BUY unit price (docs 003 §3, RRF-18):

        buy = mid + FLOOR(mid * spread_bps_buy / 10000) + markup_flat

    FLOOR on the spread component favours the platform and is integer-exact.
    """
    spread = (int(mid_per_gram_rial) * int(spread_bps_buy)) // BPS_DENOM
    return int(mid_per_gram_rial) + spread + int(markup_flat_rial)


def compute_fee(basis_rial, fee_bps, fee_flat_rial, min_fee_rial, max_fee_rial):
    """Fee on `basis_rial` (I-14: always separate, ROUND_HALF_UP). Clamped to
    [min, max] when those bounds are provided (falsy → unbounded). Never < 0."""
    fee = _round_half_up_div(int(basis_rial) * int(fee_bps), BPS_DENOM) + int(fee_flat_rial or 0)
    if min_fee_rial:
        fee = max(fee, int(min_fee_rial))
    if max_fee_rial:
        fee = min(fee, int(max_fee_rial))
    return max(fee, 0)


def asset_base_from_net(net_fiat_rial, unit_price_per_gram_rial, gram_in_base):
    """rial → gold, FLOOR (never credit a µg the net didn't pay for)."""
    return (int(net_fiat_rial) * int(gram_in_base)) // int(unit_price_per_gram_rial)


def net_from_asset_base(asset_base, unit_price_per_gram_rial, gram_in_base):
    """gold → rial, CEIL (charge enough to cover the requested quantity)."""
    numerator = int(asset_base) * int(unit_price_per_gram_rial)
    g = int(gram_in_base)
    return (numerator + g - 1) // g


# ── Buy quote shapes ──────────────────────────────────────────────────────────


def compute_buy_from_fiat(
    requested_fiat_rial, unit_price_per_gram_rial, gram_in_base,
    fee_bps, fee_flat_rial, min_fee_rial, max_fee_rial,
):
    """BUY where the customer commits a rial amount (FEE_IN): the entered amount
    is the GROSS; the fee comes out of it; the remainder buys gold (FLOOR)."""
    gross = int(requested_fiat_rial)
    fee = compute_fee(gross, fee_bps, fee_flat_rial, min_fee_rial, max_fee_rial)
    net = max(gross - fee, 0)
    asset_base = asset_base_from_net(net, unit_price_per_gram_rial, gram_in_base)
    return {
        "gross_fiat_rial": gross,
        "fee_rial": fee,
        "net_fiat_rial": net,
        "asset_base": asset_base,
    }


def compute_buy_from_asset(
    requested_asset_base, unit_price_per_gram_rial, gram_in_base,
    fee_bps, fee_flat_rial, min_fee_rial, max_fee_rial,
):
    """BUY where the customer asks for a gold quantity (FEE_ON_TOP): the metal
    cost is CEIL-ed, the fee is added on top, and the gross is their total."""
    asset_base = int(requested_asset_base)
    net = net_from_asset_base(asset_base, unit_price_per_gram_rial, gram_in_base)
    fee = compute_fee(net, fee_bps, fee_flat_rial, min_fee_rial, max_fee_rial)
    return {
        "gross_fiat_rial": net + fee,
        "fee_rial": fee,
        "net_fiat_rial": net,
        "asset_base": asset_base,
    }


def within_range(asset_base, min_order_base, max_order_base):
    """True when `asset_base` is within [min, max]. A falsy bound is ignored."""
    base = int(asset_base)
    if min_order_base and base < int(min_order_base):
        return False
    if max_order_base and base > int(max_order_base):
        return False
    return True


def quote_fingerprint(fields):
    """Deterministic SHA-256 over the canonical (sorted-key) JSON of `fields`.
    Used as a tamper-evident provenance stamp; key order is irrelevant."""
    canonical = json.dumps(fields, sort_keys=True, separators=(",", ":"), ensure_ascii=True)
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()
