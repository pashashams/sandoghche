# Copyright (c) 2026, Sandoghche
# P4 KYC API (L3). Thin wrappers over kyc_service. Mock Shahkar only.

import frappe

from sandoghche_core.services import kyc_service
from . import _envelope as env


@frappe.whitelist()
def submit_kyc(national_id=None):
    actor = env.actor_from_request()
    return env.run(lambda: kyc_service.submit_kyc(actor, national_id, ip=env.client_ip()))


@frappe.whitelist()
def get_status():
    actor = env.actor_from_request()
    return env.run(lambda: kyc_service.get_status(actor))
