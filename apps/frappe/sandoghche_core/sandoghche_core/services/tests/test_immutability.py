# Copyright (c) 2026, Sandoghche
# P2 I-1 tests: DB triggers reject UPDATE/DELETE on posted immutable rows even
# via raw frappe.db.sql (the bypass that docstatus/permission cannot catch, RRF-09).

import frappe
from frappe.tests.utils import FrappeTestCase

from sandoghche_core.services import ledger_service

from .helpers import deposit, make_customer


class TestImmutability(FrappeTestCase):
    def _expect_blocked(self, sql, *params):
        frappe.db.savepoint("imm")
        raised = False
        try:
            frappe.db.sql(sql, params or None)
        except Exception:
            raised = True
        frappe.db.rollback(save_point="imm")
        self.assertTrue(raised, "expected DB trigger to block: %s" % sql)

    def test_ledger_update_blocked(self):  # I-1
        c = make_customer()
        e = deposit(c, 1000)
        self._expect_blocked(
            "UPDATE `tabFiat Wallet Ledger` SET signed_amount=999 WHERE name=%s", e.name)
        self.assertEqual(int(frappe.db.get_value("Fiat Wallet Ledger", e.name, "signed_amount")), 1000)

    def test_ledger_delete_blocked(self):  # I-1
        c = make_customer()
        e = deposit(c, 1000)
        self._expect_blocked("DELETE FROM `tabFiat Wallet Ledger` WHERE name=%s", e.name)
        self.assertTrue(frappe.db.exists("Fiat Wallet Ledger", e.name))

    def test_audit_log_immutable(self):  # I-1 (Audit Log)
        a = ledger_service.write_audit_log(event_type="TEST_EVENT", actor="Administrator")
        self._expect_blocked("UPDATE `tabAudit Log` SET event_type='HACK' WHERE name=%s", a.name)
        self.assertEqual(frappe.db.get_value("Audit Log", a.name, "event_type"), "TEST_EVENT")

    def test_all_triggers_present(self):
        names = {r[0] for r in frappe.db.sql("SHOW TRIGGERS")}
        for expected in (
            "sdg_imm_fiat_wallet_ledger_update", "sdg_imm_fiat_wallet_ledger_delete",
            "sdg_imm_asset_ledger_update", "sdg_imm_asset_ledger_delete",
            "sdg_imm_audit_log_update", "sdg_imm_audit_log_delete",
            "sdg_imm_price_snapshot_update", "sdg_imm_price_snapshot_delete",
            "sdg_imm_price_tick_update", "sdg_imm_price_tick_delete",
        ):
            self.assertIn(expected, names)
