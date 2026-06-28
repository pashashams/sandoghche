# Copyright (c) 2026, Sandoghche
# Phase 5B tests for the read-only app-data service: ownership/fail-closed,
# honest empty vs seeded payloads, KYC status, transaction-filter whitelisting,
# display price availability, no internal-field leakage, and stable envelopes.

import uuid
from unittest.mock import patch

import frappe
from frappe.tests.utils import FrappeTestCase
from frappe.utils import now_datetime

from sandoghche_core.services import app_data_service as app_data
from sandoghche_core.services import kyc_service, ledger_service
from sandoghche_core.services.exceptions import PermissionScopeError
from .helpers import deposit, make_customer, uref

GOLD = "GOLD18"

# Internal/security fields that must NEVER appear in any serialized payload.
FORBIDDEN_KEYS = {
    "idempotency_key", "idempotency_root", "hold_idempotency_key",
    "payout_idempotency_key", "balance_after", "reversal_of", "lock_token",
    "approved_by", "dispatched_by", "reviewed_by", "authority",
    "verified_amount_rial", "mobile", "national_id", "iban",
}


def _ensure_gold():
    """Idempotently ensure the GOLD18 Asset Product exists (it ships as a fixture;
    create it here so the suite is self-contained regardless of fixture sync)."""
    if frappe.db.exists("Asset Product", GOLD):
        return
    doc = frappe.get_doc({
        "doctype": "Asset Product",
        "asset_code": GOLD,
        "display_name": "طلای ۱۸ عیار آب‌شده",
        "asset_class": "PRECIOUS_METAL",
        "quote_unit": "GRAM",
        "base_unit": "MICROGRAM",
        "base_unit_scale": 1_000_000,
        "display_unit": "MILLIGRAM",
        "display_unit_scale": 1_000,
        "purity": 750,
        "is_tradable": 1,
        "is_custodial": 1,
        "is_active": 1,
    })
    doc.flags.ignore_permissions = True
    doc.insert(ignore_permissions=True)


def _credit_gold(customer, base):
    return ledger_service.post_asset_entry(
        customer=customer, asset_code=GOLD, signed_amount=base,
        entry_type="TRADE_BUY_CREDIT",
        reference_doctype="Trade Order", reference_name=uref("TO"),
        idempotency_key="GOLD:" + uuid.uuid4().hex,
    )


def _make_order(customer, side="BUY", status="SETTLED"):
    doc = frappe.get_doc({
        "doctype": "Trade Order",
        "customer": customer,
        "asset_code": GOLD,
        "side": side,
        "status": status,
        "fiat_amount_rial": 50_000_000,
        "gross_fiat_rial": 50_000_000,
        "fee_amount_rial": 250_000,
        "net_asset_base": 1_452_300,
        "asset_amount_base": 1_452_300,
    })
    doc.flags.ignore_permissions = True
    doc.insert(ignore_permissions=True)
    return doc.name


def _deep_keys(obj):
    """Yield every dict key appearing anywhere in a nested structure."""
    if isinstance(obj, dict):
        for k, v in obj.items():
            yield k
            yield from _deep_keys(v)
    elif isinstance(obj, (list, tuple)):
        for v in obj:
            yield from _deep_keys(v)


class TestAppDataService(FrappeTestCase):
    def setUp(self):
        _ensure_gold()

    # 1) Guest / unknown actor cannot access financial reads (fail closed).
    def test_no_actor_is_forbidden(self):
        for fn in (
            app_data.get_dashboard,
            app_data.get_wallet_summary,
            app_data.get_assets,
            app_data.list_orders,
            app_data.list_transactions,
        ):
            with self.assertRaises(PermissionScopeError):
                fn(None)

    def test_unknown_customer_is_forbidden(self):
        with self.assertRaises(PermissionScopeError):
            app_data.get_dashboard("CUST-NOPE")

    # 2) Empty user → honest zero/empty payload (no fabricated balance).
    def test_empty_user_zero_payload(self):
        c = make_customer()
        d = app_data.get_dashboard(c)
        self.assertEqual(d["wallet"]["derived_rial"], 0)
        self.assertEqual(d["wallet"]["spendable_rial"], 0)
        self.assertEqual(d["asset_balance"]["derived_base"], 0)
        self.assertEqual(d["orders"], [])
        self.assertEqual(d["transactions"], [])
        self.assertEqual(app_data.get_assets(c)["history"], [])

    # 3) Seeded user → real wallet/asset/orders/transactions.
    def test_seeded_user_populated(self):
        c = make_customer()
        deposit(c, 152_400_000)
        _credit_gold(c, 2_531_000)
        _make_order(c, side="BUY", status="SETTLED")

        d = app_data.get_dashboard(c)
        self.assertEqual(d["wallet"]["derived_rial"], 152_400_000)
        self.assertEqual(d["asset_balance"]["derived_base"], 2_531_000)
        self.assertEqual(len(d["orders"]), 1)
        self.assertTrue(len(d["transactions"]) >= 2)  # deposit + gold credit

        w = app_data.get_wallet_summary(c)
        self.assertEqual(w["wallet"]["derived_rial"], 152_400_000)

        a = app_data.get_assets(c)
        self.assertEqual(a["balance"]["derived_base"], 2_531_000)
        self.assertEqual(a["asset"]["asset_code"], GOLD)

    # 4) Ownership isolation: each actor sees only its own records.
    def test_ownership_isolation(self):
        a = make_customer()
        b = make_customer()
        deposit(a, 1_000_000)
        deposit(b, 2_000_000)
        deposit(b, 3_000_000)

        self.assertEqual(len(app_data.list_transactions(a)), 1)
        self.assertEqual(len(app_data.list_transactions(b)), 2)
        self.assertEqual(app_data.get_wallet_summary(a)["wallet"]["derived_rial"], 1_000_000)
        self.assertEqual(app_data.get_wallet_summary(b)["wallet"]["derived_rial"], 5_000_000)

    # 5) KYC status surfaces correctly.
    def test_kyc_status(self):
        from .helpers import make_customer_by_mobile
        c = make_customer_by_mobile()
        before = app_data.get_kyc_status(c)
        self.assertEqual(before["kyc_status"], "UNVERIFIED")
        kyc_service.submit_kyc(c, "2222222222")  # mock provider → PASS
        after = app_data.get_kyc_status(c)
        self.assertEqual(after["kyc_status"], "VERIFIED")

    # 6) Transaction filters are whitelist-validated.
    def test_transaction_filter_whitelist(self):
        c = make_customer()
        deposit(c, 1_000_000)
        _credit_gold(c, 500_000)

        only_buy = app_data.list_transactions(c, tx_filter="BUY")
        self.assertTrue(all(t["filter"] == "BUY" for t in only_buy))
        self.assertEqual(len(only_buy), 1)

        only_dep = app_data.list_transactions(c, tx_filter="DEPOSIT")
        self.assertTrue(all(t["filter"] == "DEPOSIT" for t in only_dep))

        # Unknown filter must be ignored (no escape, no error) → returns all.
        evil = app_data.list_transactions(c, tx_filter="1=1; DROP TABLE")
        self.assertEqual(len(evil), len(app_data.list_transactions(c)))

    # 7) Price: controlled-unavailable when no tick, real when a tick exists.
    # (Price Tick is append-only immutable, so we use a synthetic no-tick asset
    # for the unavailable case rather than deleting rows.)
    def test_price_unavailable_then_available(self):
        self.assertEqual(
            app_data.get_price_snapshot("NO_TICK_ASSET"),
            {"available": False, "asset_code": "NO_TICK_ASSET"},
        )

        cfg = frappe.get_single("System Config")
        cfg.spread_bps_buy = 50
        cfg.spread_bps_sell = 50
        cfg.markup_flat_rial_per_gram = 0
        cfg.flags.ignore_permissions = True
        cfg.save(ignore_permissions=True)

        tick = frappe.get_doc({
            "doctype": "Price Tick", "asset_code": GOLD,
            "mid_price_per_gram_rial": 34_000_000, "source": "TEST",
            "tick_datetime": now_datetime(),
        })
        tick.flags.ignore_permissions = True
        tick.insert(ignore_permissions=True)

        snap = app_data.get_price_snapshot(GOLD)
        self.assertTrue(snap["available"])
        self.assertEqual(snap["buy_per_gram_rial"], 34_000_000 + 34_000_000 * 50 // 10000)
        self.assertEqual(snap["sell_per_gram_rial"], 34_000_000 - 34_000_000 * 50 // 10000)

    # 8/9) No internal/private fields appear anywhere in serialized payloads.
    def test_no_internal_fields_leak(self):
        c = make_customer()
        deposit(c, 1_000_000)
        _credit_gold(c, 500_000)
        _make_order(c)

        for payload in (
            app_data.get_dashboard(c),
            app_data.get_wallet_summary(c),
            app_data.get_assets(c),
            {"orders": app_data.list_orders(c)},
            {"items": app_data.list_transactions(c)},
        ):
            leaked = FORBIDDEN_KEYS.intersection(set(_deep_keys(payload)))
            self.assertEqual(leaked, set(), "leaked internal fields: %s" % leaked)

    # 10) The API layer returns the stable canonical envelope.
    def test_api_envelope_stable(self):
        c = make_customer()
        deposit(c, 1_000_000)
        from sandoghche_core.api import app_data as api_app_data

        with patch("sandoghche_core.api._envelope.actor_from_request", return_value=c):
            res = api_app_data.get_dashboard()
        self.assertTrue(res["ok"])
        self.assertIn("data", res)
        self.assertIn("request_id", res)
        self.assertIn("meta", res)
        self.assertEqual(res["data"]["wallet"]["derived_rial"], 1_000_000)

        # Guest (no actor) → forbidden envelope, not data.
        with patch("sandoghche_core.api._envelope.actor_from_request", return_value=None):
            res2 = api_app_data.get_dashboard()
        self.assertFalse(res2["ok"])
        self.assertEqual(res2["error"]["code"], "FORBIDDEN")
