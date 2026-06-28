# Copyright (c) 2026, Sandoghche
# Phase 6A tests for the price engine + quote service (FrappeTestCase — needs a
# Frappe bench/DB to run). Covers the spec's required scenarios: guest/unknown
# forbidden, valid creation, fail-closed on missing/stale price and non-tradable
# asset, below-minimum rejection, deterministic math, expiry, ownership isolation,
# idempotency, and the hard no-mutation guarantees (no ledger/wallet/holding/order
# changes), plus no internal-field leakage and a stable envelope.

import uuid
from unittest.mock import patch

import frappe
from frappe.tests.utils import FrappeTestCase
from frappe.utils import add_to_date, now_datetime

from sandoghche_core.services import balance_service, price_engine, quote_service
from sandoghche_core.services import quote_constants as qc
from sandoghche_core.services.constants import ASSET_LEDGER, FIAT_LEDGER, RIAL
from sandoghche_core.services.exceptions import PermissionScopeError, QuoteError
from .helpers import deposit, make_customer

GOLD = "GOLD18"
NO_TICK_ASSET = "TEST_NO_TICK"

# Internal/security fields that must NEVER appear in a serialized quote payload.
FORBIDDEN_KEYS = {
    "idempotency_key", "created_actor", "source_price_tick", "fee_rule",
    "mid_price_per_gram_rial", "spread_bps_applied", "markup_flat_applied",
    "fee_bps_applied", "fee_flat_applied", "lock_token", "balance_after",
    "national_id", "mobile", "iban",
}


def _ensure_asset(asset_code, tradable=1, active=1):
    """Idempotently ensure a tradable Asset Product with order bounds exists."""
    if frappe.db.exists("Asset Product", asset_code):
        frappe.db.set_value("Asset Product", asset_code, {
            "is_tradable": tradable, "is_active": active,
            "min_order_base": 100_000, "max_order_base": 500_000_000,
            "base_unit": "MICROGRAM", "base_unit_scale": 1_000_000,
        })
        return
    doc = frappe.get_doc({
        "doctype": "Asset Product", "asset_code": asset_code,
        "display_name": asset_code, "asset_class": "PRECIOUS_METAL",
        "quote_unit": "GRAM", "base_unit": "MICROGRAM", "base_unit_scale": 1_000_000,
        "display_unit": "MILLIGRAM", "display_unit_scale": 1_000, "purity": 750,
        "is_tradable": tradable, "is_custodial": 1, "is_active": active,
        "min_order_base": 100_000, "max_order_base": 500_000_000,
    })
    doc.flags.ignore_permissions = True
    doc.insert(ignore_permissions=True)


def _set_config(spread_buy=50, markup=0, halted=0, tick_ttl=60, quote_ttl=90):
    cfg = frappe.get_single("System Config")
    cfg.spread_bps_buy = spread_buy
    cfg.markup_flat_rial_per_gram = markup
    cfg.trading_halted = halted
    cfg.price_tick_ttl_seconds = tick_ttl
    cfg.quote_ttl_seconds = quote_ttl
    cfg.flags.ignore_permissions = True
    cfg.save(ignore_permissions=True)


def _add_tick(asset_code=GOLD, mid=34_000_000, age_seconds=0):
    tick = frappe.get_doc({
        "doctype": "Price Tick", "asset_code": asset_code,
        "mid_price_per_gram_rial": mid, "source": "TEST",
        "tick_datetime": add_to_date(now_datetime(), seconds=-age_seconds),
    })
    tick.flags.ignore_permissions = True
    tick.insert(ignore_permissions=True)
    return tick.name


def _add_buy_fee_rule(asset_code=GOLD, fee_bps=50, fee_flat=0, min_fee=0, max_fee=0):
    doc = frappe.get_doc({
        "doctype": "Fee Rule", "fee_code": "TESTFEE-" + uuid.uuid4().hex[:6],
        "asset_code": asset_code, "side": "BUY", "fee_model": "PERCENT",
        "fee_bps": fee_bps, "fee_flat_rial": fee_flat,
        "min_fee_rial": min_fee, "max_fee_rial": max_fee,
        "fee_basis": "FEE_IN", "is_active": 1,
    })
    doc.flags.ignore_permissions = True
    doc.insert(ignore_permissions=True)
    return doc.name


def _deep_keys(obj):
    if isinstance(obj, dict):
        for k, v in obj.items():
            yield k
            yield from _deep_keys(v)
    elif isinstance(obj, (list, tuple)):
        for v in obj:
            yield from _deep_keys(v)


class TestQuoteService(FrappeTestCase):
    def setUp(self):
        _ensure_asset(GOLD)
        _set_config()

    # 1) Guest (no actor) cannot create a quote.
    def test_guest_cannot_create_quote(self):
        _add_tick()
        with self.assertRaises(PermissionScopeError):
            quote_service.create_buy_quote(None, asset_code=GOLD, requested_kind="FIAT", amount=100_000_000)

    # 2) Unknown actor/customer cannot create a quote.
    def test_unknown_customer_cannot_create_quote(self):
        _add_tick()
        with self.assertRaises(PermissionScopeError):
            quote_service.create_buy_quote("CUST-NOPE", asset_code=GOLD, requested_kind="FIAT", amount=100_000_000)

    # 3) Authenticated customer can create a quote with a valid tick.
    def test_create_quote_with_valid_tick(self):
        c = make_customer()
        _add_tick(mid=34_000_000)
        q = quote_service.create_buy_quote(c, asset_code=GOLD, requested_kind="FIAT", amount=100_000_000)
        self.assertEqual(q["status"], "ACTIVE")
        self.assertEqual(q["side"], "BUY")
        self.assertEqual(q["asset_code"], GOLD)
        self.assertTrue(q["quote_id"])
        self.assertGreater(q["asset_base"], 0)
        self.assertEqual(q["can_continue"], False)  # ordering is deferred

    # 4) Quote fails closed when no price tick exists.
    def test_fails_when_no_tick(self):
        c = make_customer()
        _ensure_asset(NO_TICK_ASSET)  # tradable asset, but no Price Tick
        with self.assertRaises(QuoteError) as ctx:
            quote_service.create_buy_quote(c, asset_code=NO_TICK_ASSET, requested_kind="FIAT", amount=100_000_000)
        self.assertEqual(ctx.exception.code, qc.ERR_PRICE_UNAVAILABLE)

    # 5) Quote fails closed when the latest tick is stale.
    def test_fails_when_tick_stale(self):
        c = make_customer()
        _set_config(tick_ttl=60)
        _add_tick(mid=34_000_000, age_seconds=3600)  # 1h old ≫ 60s
        with self.assertRaises(QuoteError) as ctx:
            quote_service.create_buy_quote(c, asset_code=GOLD, requested_kind="FIAT", amount=100_000_000)
        self.assertEqual(ctx.exception.code, qc.ERR_PRICE_UNAVAILABLE)

    # 6) Quote fails for an unknown / non-tradable asset.
    def test_fails_for_non_tradable_asset(self):
        c = make_customer()
        _ensure_asset("TEST_HALTED_ASSET", tradable=0)
        _add_tick(asset_code="TEST_HALTED_ASSET")
        with self.assertRaises(QuoteError) as ctx:
            quote_service.create_buy_quote(c, asset_code="TEST_HALTED_ASSET", requested_kind="FIAT", amount=100_000_000)
        self.assertEqual(ctx.exception.code, qc.ERR_ASSET_NOT_TRADABLE)

    def test_fails_for_unknown_asset(self):
        c = make_customer()
        with self.assertRaises(QuoteError) as ctx:
            quote_service.create_buy_quote(c, asset_code="DOES_NOT_EXIST", requested_kind="FIAT", amount=100_000_000)
        self.assertEqual(ctx.exception.code, qc.ERR_ASSET_NOT_TRADABLE)

    # 7) Quote fails below the minimum order amount.
    def test_fails_below_minimum(self):
        c = make_customer()
        _add_tick(mid=34_000_000)
        # 1,000,000 rial → ~29,265 µg < min_order_base (100,000 µg)
        with self.assertRaises(QuoteError) as ctx:
            quote_service.create_buy_quote(c, asset_code=GOLD, requested_kind="FIAT", amount=1_000_000)
        self.assertEqual(ctx.exception.code, qc.ERR_AMOUNT_OUT_OF_RANGE)

    def test_invalid_requested_kind_rejected(self):
        c = make_customer()
        _add_tick()
        with self.assertRaises(QuoteError) as ctx:
            quote_service.create_buy_quote(c, asset_code=GOLD, requested_kind="SIDEWAYS", amount=100_000_000)
        self.assertEqual(ctx.exception.code, qc.ERR_VALIDATION)

    # 8) Quote computes deterministically (unit price, fee, net, floored qty).
    def test_deterministic_fiat_math(self):
        c = make_customer()
        _add_tick(mid=34_000_000)            # spread 50 bps, no markup
        _add_buy_fee_rule(fee_bps=50)        # 0.5% FEE_IN
        q = quote_service.create_buy_quote(c, asset_code=GOLD, requested_kind="FIAT", amount=100_000_000)
        self.assertEqual(q["price_per_gram_rial"], 34_170_000)  # 34,000,000 + 0.5%
        self.assertEqual(q["gross_fiat_rial"], 100_000_000)
        self.assertEqual(q["fee_rial"], 500_000)               # 0.5% of gross, ROUND_HALF_UP
        self.assertEqual(q["net_fiat_rial"], 99_500_000)
        # FLOOR: the locked qty costs ≤ net, and one more µg would exceed it.
        qty, unit, net, scale = q["asset_base"], 34_170_000, 99_500_000, 1_000_000
        self.assertLessEqual(qty * unit, net * scale)
        self.assertGreater((qty + 1) * unit, net * scale)

    def test_deterministic_asset_math(self):
        c = make_customer()
        _add_tick(mid=50_000_000)  # unit = 50,000,000 + 0.5% = 50,250,000
        q = quote_service.create_buy_quote(c, asset_code=GOLD, requested_kind="ASSET", amount=2_000_000)
        self.assertEqual(q["asset_base"], 2_000_000)
        self.assertEqual(q["price_per_gram_rial"], 50_250_000)
        self.assertEqual(q["net_fiat_rial"], 100_500_000)  # 2g * 50,250,000, CEIL
        self.assertEqual(q["fee_rial"], 0)                 # no fee rule here
        self.assertEqual(q["gross_fiat_rial"], 100_500_000)

    # 9) Quote has a valid_until and a positive countdown.
    def test_has_validity_window(self):
        c = make_customer()
        _set_config(quote_ttl=90)
        _add_tick()
        q = quote_service.create_buy_quote(c, asset_code=GOLD, requested_kind="FIAT", amount=100_000_000)
        self.assertIsNotNone(q["valid_until"])
        self.assertEqual(q["ttl_seconds"], 90)
        self.assertGreater(q["expires_in_seconds"], 0)
        self.assertLessEqual(q["expires_in_seconds"], 90)

    # 10) A customer cannot read another customer's quote.
    def test_cross_customer_cannot_read(self):
        a, b = make_customer(), make_customer()
        _add_tick()
        q = quote_service.create_buy_quote(a, asset_code=GOLD, requested_kind="FIAT", amount=100_000_000)
        # owner can read
        self.assertEqual(quote_service.get_quote(a, q["quote_id"])["quote_id"], q["quote_id"])
        # other customer cannot (treated as NOT_FOUND — no existence leak)
        with self.assertRaises(QuoteError) as ctx:
            quote_service.get_quote(b, q["quote_id"])
        self.assertEqual(ctx.exception.code, qc.ERR_NOT_FOUND)

    # 11) An elapsed quote reads back as EXPIRED.
    def test_expired_quote_status(self):
        c = make_customer()
        _add_tick()
        q = quote_service.create_buy_quote(c, asset_code=GOLD, requested_kind="FIAT", amount=100_000_000)
        frappe.db.set_value(qc.QUOTE, q["quote_id"], "valid_until", add_to_date(now_datetime(), seconds=-1))
        after = quote_service.get_quote(c, q["quote_id"])
        self.assertEqual(after["status"], "EXPIRED")
        self.assertEqual(after["expires_in_seconds"], 0)

    # 12) An idempotency key returns the same active quote.
    def test_idempotency_replay(self):
        c = make_customer()
        _add_tick()
        key = "BUYQ:" + uuid.uuid4().hex
        q1 = quote_service.create_buy_quote(c, asset_code=GOLD, requested_kind="FIAT", amount=100_000_000, idempotency_key=key)
        q2 = quote_service.create_buy_quote(c, asset_code=GOLD, requested_kind="FIAT", amount=100_000_000, idempotency_key=key)
        self.assertEqual(q1["quote_id"], q2["quote_id"])
        self.assertTrue(q2["idempotent_replay"])

    # 13/14/15) Creating a quote mutates NOTHING: no ledger rows, no balances, no holdings, no orders.
    def test_no_mutation_on_quote(self):
        c = make_customer()
        deposit(c, 200_000_000)  # give the customer a real balance
        _add_tick()

        fiat_before = balance_service.get_derived_fiat_balance(c)
        asset_before = balance_service.get_derived_asset_balance(c, GOLD)
        fiat_rows = frappe.db.count(FIAT_LEDGER, {"customer": c})
        asset_rows = frappe.db.count(ASSET_LEDGER, {"customer": c})
        orders = frappe.db.count("Trade Order", {"customer": c})
        snapshots = frappe.db.count("Price Snapshot")

        quote_service.create_buy_quote(c, asset_code=GOLD, requested_kind="FIAT", amount=100_000_000)

        self.assertEqual(balance_service.get_derived_fiat_balance(c), fiat_before)
        self.assertEqual(balance_service.get_derived_asset_balance(c, GOLD), asset_before)
        self.assertEqual(frappe.db.count(FIAT_LEDGER, {"customer": c}), fiat_rows)
        self.assertEqual(frappe.db.count(ASSET_LEDGER, {"customer": c}), asset_rows)
        self.assertEqual(frappe.db.count("Trade Order", {"customer": c}), orders)
        self.assertEqual(frappe.db.count("Price Snapshot"), snapshots)

    # 16) No internal/private fields leak in any serialized payload.
    def test_no_internal_fields_leak(self):
        c = make_customer()
        _add_tick()
        _add_buy_fee_rule()
        q = quote_service.create_buy_quote(c, asset_code=GOLD, requested_kind="FIAT", amount=100_000_000)
        leaked = FORBIDDEN_KEYS.intersection(set(_deep_keys(q)))
        self.assertEqual(leaked, set(), "leaked internal fields: %s" % leaked)

    def test_cancel_quote(self):
        c = make_customer()
        _add_tick()
        q = quote_service.create_buy_quote(c, asset_code=GOLD, requested_kind="FIAT", amount=100_000_000)
        cancelled = quote_service.cancel_quote(c, q["quote_id"])
        self.assertEqual(cancelled["status"], "CANCELLED")

    # API layer returns the stable canonical envelope; guest is forbidden.
    def test_api_envelope_and_guest(self):
        c = make_customer()
        _add_tick()
        from sandoghche_core.api import quotes as api_quotes

        with patch("sandoghche_core.api._envelope.actor_from_request", return_value=c):
            res = api_quotes.create_buy_quote(asset_code=GOLD, requested_kind="FIAT", amount="100000000")
        self.assertTrue(res["ok"])
        self.assertIn("data", res)
        self.assertEqual(res["data"]["status"], "ACTIVE")

        with patch("sandoghche_core.api._envelope.actor_from_request", return_value=None):
            guest = api_quotes.create_buy_quote(asset_code=GOLD, requested_kind="FIAT", amount="100000000")
        self.assertFalse(guest["ok"])
        self.assertEqual(guest["error"]["code"], "FORBIDDEN")

    def test_price_unavailable_maps_to_envelope_code(self):
        c = make_customer()
        _ensure_asset(NO_TICK_ASSET)
        from sandoghche_core.api import quotes as api_quotes
        with patch("sandoghche_core.api._envelope.actor_from_request", return_value=c):
            res = api_quotes.create_buy_quote(asset_code=NO_TICK_ASSET, requested_kind="FIAT", amount="100000000")
        self.assertFalse(res["ok"])
        self.assertEqual(res["error"]["code"], "UPSTREAM_UNAVAILABLE")
