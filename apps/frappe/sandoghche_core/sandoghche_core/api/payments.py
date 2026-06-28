# Copyright (c) 2026, Sandoghche
# P5A payment endpoints. Thin API layer: parse request, call service, envelope.

import frappe

from sandoghche_core.api import _envelope as env
from sandoghche_core.services import payment_service


@frappe.whitelist()
def initiate_deposit(amount_rial=None, idempotency_key=None):
    actor = env.actor_from_request()
    return env.run(lambda: payment_service.initiate_deposit(
        actor,
        amount_rial=amount_rial,
        idempotency_key=idempotency_key,
        ip=env.client_ip(),
    ))


@frappe.whitelist()
def verify_deposit(
    payment=None,
    authority=None,
    expected_amount_rial=None,
    simulated_status=None,
    simulated_amount_rial=None,
):
    actor = env.actor_from_request()
    return env.run(lambda: payment_service.verify_deposit(
        actor,
        payment=payment,
        authority=authority,
        expected_amount_rial=expected_amount_rial,
        simulated_status=simulated_status,
        simulated_amount_rial=simulated_amount_rial,
        ip=env.client_ip(),
    ))
