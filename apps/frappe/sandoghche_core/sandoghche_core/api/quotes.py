# Copyright (c) 2026, Sandoghche
# Phase 6A — Quote API (L3). THIN whitelisted wrappers: resolve the actor from the
# BFF header (X-Sandoghche-Actor, RRF-19), call the quote service, return the
# canonical envelope. allow_guest defaults to False on @frappe.whitelist(), so a
# guest (no service-token caller) cannot reach these; ownership is then enforced in
# the service via the actor (a customer only ever sees its own quotes).
#
# These endpoints create a PREVIEW quote only — never an order, payment, ledger
# entry, or balance change.

import frappe

from sandoghche_core.services import quote_service
from . import _envelope as env


@frappe.whitelist()
def create_buy_quote(asset_code=None, requested_kind=None, amount=None, idempotency_key=None):
    actor = env.actor_from_request()
    return env.run(lambda: quote_service.create_buy_quote(
        actor,
        asset_code=asset_code,
        requested_kind=requested_kind,
        amount=amount,
        idempotency_key=idempotency_key,
    ))


@frappe.whitelist()
def get_quote(quote_id=None):
    actor = env.actor_from_request()
    return env.run(lambda: quote_service.get_quote(actor, quote_id))


@frappe.whitelist()
def cancel_quote(quote_id=None):
    actor = env.actor_from_request()
    return env.run(lambda: quote_service.cancel_quote(actor, quote_id))
