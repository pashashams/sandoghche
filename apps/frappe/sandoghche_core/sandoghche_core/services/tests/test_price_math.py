# Copyright (c) 2026, Sandoghche
# Phase 6A — PURE unit tests for the deterministic price/quote math. This module
# has NO Frappe dependency (price_math imports only the stdlib), so it runs under
# plain `python` as well as the Frappe test runner. It pins the canonical rounding
# contract (Foundation Contract §C, docs 003 §3): integer-only money, FLOOR on
# rial→gold, CEIL on gold→rial (BUY-by-asset), ROUND_HALF_UP on fees.

import importlib.util
import os
import unittest

# Load price_math.py directly by path so the test is independent of the Frappe
# package machinery (the module is self-contained: stdlib only).
_HERE = os.path.dirname(os.path.abspath(__file__))
_PRICE_MATH_PATH = os.path.join(_HERE, "..", "price_math.py")
_spec = importlib.util.spec_from_file_location("sdg_price_math", _PRICE_MATH_PATH)
price_math = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(price_math)

SCALE = 1_000_000  # µg per gram (GOLD18 base_unit_scale)


class TestBuyUnitPrice(unittest.TestCase):
    def test_buy_price_applies_spread_and_markup_floor(self):
        # docs 003 §3 worked example: mid=50,000,000 bps=150 markup=0 → 50,750,000
        self.assertEqual(price_math.buy_unit_price(50_000_000, 150, 0), 50_750_000)

    def test_buy_price_floors_the_spread_component(self):
        # 7 * 150 / 10000 = 0.105 → FLOOR 0, so price is unchanged by a tiny spread.
        self.assertEqual(price_math.buy_unit_price(7, 150, 0), 7)

    def test_buy_price_adds_flat_markup(self):
        self.assertEqual(price_math.buy_unit_price(34_000_000, 50, 25_000), 34_000_000 + 170_000 + 25_000)


class TestFee(unittest.TestCase):
    def test_fee_is_percentage_of_basis(self):
        self.assertEqual(price_math.compute_fee(100_000_000, 50, 0, None, None), 500_000)

    def test_fee_rounds_half_up(self):
        # basis=1, bps=5000 → exact 0.5 → ROUND_HALF_UP → 1
        self.assertEqual(price_math.compute_fee(1, 5000, 0, None, None), 1)
        # basis=1, bps=4999 → 0.4999 → 0
        self.assertEqual(price_math.compute_fee(1, 4999, 0, None, None), 0)

    def test_fee_adds_flat_component(self):
        self.assertEqual(price_math.compute_fee(100_000_000, 50, 10_000, None, None), 510_000)

    def test_fee_clamped_to_min(self):
        self.assertEqual(price_math.compute_fee(100_000_000, 50, 0, 600_000, None), 600_000)

    def test_fee_clamped_to_max(self):
        self.assertEqual(price_math.compute_fee(100_000_000, 50, 0, None, 400_000), 400_000)

    def test_fee_never_negative(self):
        self.assertEqual(price_math.compute_fee(0, 0, 0, None, None), 0)


class TestBuyFromFiat(unittest.TestCase):
    def test_clean_division_is_exact(self):
        # unit_price = 1,000,000 rial/gram = 1 rial/µg; no fee → 10,000,000 rial = 10g.
        r = price_math.compute_buy_from_fiat(10_000_000, 1_000_000, SCALE, 0, 0, None, None)
        self.assertEqual(r["gross_fiat_rial"], 10_000_000)
        self.assertEqual(r["fee_rial"], 0)
        self.assertEqual(r["net_fiat_rial"], 10_000_000)
        self.assertEqual(r["asset_base"], 10_000_000)  # 10 g in µg

    def test_fee_is_inclusive_net_is_gross_minus_fee(self):
        # FEE_IN: the entered amount is the gross; fee comes out of it.
        r = price_math.compute_buy_from_fiat(100_000_000, 34_170_000, SCALE, 50, 0, None, None)
        self.assertEqual(r["gross_fiat_rial"], 100_000_000)
        self.assertEqual(r["fee_rial"], 500_000)
        self.assertEqual(r["net_fiat_rial"], 99_500_000)

    def test_asset_base_is_floored_no_over_credit(self):
        # The locked quantity must be the FLOOR: never credit a µg the net didn't buy.
        unit, net_after_fee = 34_170_000, 99_500_000
        r = price_math.compute_buy_from_fiat(100_000_000, unit, SCALE, 50, 0, None, None)
        qty = r["asset_base"]
        # qty µg cost ≤ net, and one more µg would exceed net (exact FLOOR boundary).
        self.assertLessEqual(qty * unit, net_after_fee * SCALE)
        self.assertGreater((qty + 1) * unit, net_after_fee * SCALE)

    def test_conservation_gross_equals_net_plus_fee(self):
        r = price_math.compute_buy_from_fiat(100_000_000, 34_170_000, SCALE, 50, 0, None, None)
        self.assertEqual(r["net_fiat_rial"] + r["fee_rial"], r["gross_fiat_rial"])


class TestBuyFromAsset(unittest.TestCase):
    def test_clean_case_no_fee(self):
        # 2g at 1,000,000 rial/g, no fee → net=gross=2,000,000, qty unchanged.
        r = price_math.compute_buy_from_asset(2_000_000, 1_000_000, SCALE, 0, 0, None, None)
        self.assertEqual(r["asset_base"], 2_000_000)
        self.assertEqual(r["net_fiat_rial"], 2_000_000)
        self.assertEqual(r["fee_rial"], 0)
        self.assertEqual(r["gross_fiat_rial"], 2_000_000)

    def test_net_is_ceiled_no_under_charge(self):
        # 1 µg at 999,999 rial/g → metal cost 0.999999 rial → CEIL to 1 (never 0).
        r = price_math.compute_buy_from_asset(1, 999_999, SCALE, 0, 0, None, None)
        self.assertEqual(r["net_fiat_rial"], 1)

    def test_fee_is_on_top_gross_is_net_plus_fee(self):
        # FEE_ON_TOP: fee added to the metal cost.
        r = price_math.compute_buy_from_asset(2_000_000, 50_000_000, SCALE, 100, 0, None, None)
        self.assertEqual(r["net_fiat_rial"], 100_000_000)  # 2g * 50,000,000
        self.assertEqual(r["fee_rial"], 1_000_000)          # 1% of net
        self.assertEqual(r["gross_fiat_rial"], 101_000_000)


class TestWithinRange(unittest.TestCase):
    def test_below_min_is_out_of_range(self):
        self.assertFalse(price_math.within_range(50_000, 100_000, 500_000_000))

    def test_at_bounds_is_in_range(self):
        self.assertTrue(price_math.within_range(100_000, 100_000, 500_000_000))
        self.assertTrue(price_math.within_range(500_000_000, 100_000, 500_000_000))

    def test_above_max_is_out_of_range(self):
        self.assertFalse(price_math.within_range(500_000_001, 100_000, 500_000_000))

    def test_missing_bounds_are_ignored(self):
        self.assertTrue(price_math.within_range(1, 0, 0))
        self.assertTrue(price_math.within_range(1, None, None))


class TestFingerprint(unittest.TestCase):
    def test_is_deterministic(self):
        a = price_math.quote_fingerprint({"asset": "GOLD18", "unit": 34_170_000, "qty": 2_911_911})
        b = price_math.quote_fingerprint({"qty": 2_911_911, "unit": 34_170_000, "asset": "GOLD18"})
        self.assertEqual(a, b)  # key order must not matter

    def test_differs_on_any_change(self):
        a = price_math.quote_fingerprint({"asset": "GOLD18", "unit": 34_170_000})
        b = price_math.quote_fingerprint({"asset": "GOLD18", "unit": 34_170_001})
        self.assertNotEqual(a, b)

    def test_is_hex_sha256(self):
        h = price_math.quote_fingerprint({"x": 1})
        self.assertEqual(len(h), 64)
        int(h, 16)  # raises if not hex


if __name__ == "__main__":
    unittest.main()
