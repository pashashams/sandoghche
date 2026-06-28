# Copyright (c) 2026, Sandoghche
# P5A wallet mutation endpoints. Read endpoints remain in api.app_data.

import frappe

from sandoghche_core.api import _envelope as env
from sandoghche_core.services import withdrawal_service


@frappe.whitelist()
def request_withdrawal(amount_rial=None, bank_account=None, idempotency_key=None):
    actor = env.actor_from_request()
    return env.run(lambda: withdrawal_service.request_withdrawal(
        actor,
        amount_rial=amount_rial,
        bank_account=bank_account,
        idempotency_key=idempotency_key,
        ip=env.client_ip(),
    ))
