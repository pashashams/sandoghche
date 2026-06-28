# Copyright (c) 2026, Sandoghche
# Phase 5B app-data API (L3). THIN read-only wrappers: resolve the actor from the
# BFF header, call the read service, and return the canonical envelope. No method
# here mutates anything. allow_guest defaults to False on @frappe.whitelist(), so
# every method requires an authenticated (service-token) caller; ownership is then
# enforced in the service via the actor (a caller only ever sees its own records).

import frappe

from sandoghche_core.services import app_data_service as app_data
from . import _envelope as env


@frappe.whitelist()
def get_dashboard():
    actor = env.actor_from_request()
    return env.run(lambda: app_data.get_dashboard(actor))


@frappe.whitelist()
def get_wallet_summary():
    actor = env.actor_from_request()
    return env.run(lambda: app_data.get_wallet_summary(actor))


@frappe.whitelist()
def get_assets():
    actor = env.actor_from_request()
    return env.run(lambda: app_data.get_assets(actor))


@frappe.whitelist()
def list_orders(limit=None):
    actor = env.actor_from_request()
    return env.run(lambda: {"orders": app_data.list_orders(actor, limit=limit)})


@frappe.whitelist()
def list_transactions(filter=None, limit=None):
    # `filter` is whitelist-validated inside the service (unknown → ignored).
    actor = env.actor_from_request()
    return env.run(
        lambda: {"items": app_data.list_transactions(actor, tx_filter=filter, limit=limit)}
    )


@frappe.whitelist()
def get_price_snapshot(asset_code=None):
    # Display price is not customer-specific; no actor needed. Still not guest-open
    # (service-token caller only). Returns {available: false} when no tick exists.
    return env.run(lambda: app_data.get_price_snapshot(asset_code or app_data.GOLD))


@frappe.whitelist()
def get_profile_summary():
    actor = env.actor_from_request()
    return env.run(lambda: app_data.get_profile_summary(actor))


@frappe.whitelist()
def get_kyc_status():
    actor = env.actor_from_request()
    return env.run(lambda: app_data.get_kyc_status(actor))
