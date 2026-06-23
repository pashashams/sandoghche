# Copyright (c) 2026, Sandoghche
# P4 bank account API (L3). Thin wrappers; mock verification provider only.

import frappe

from sandoghche_core.services import bank_account_service
from . import _envelope as env


@frappe.whitelist()
def add(iban=None, card_number=None, account_holder_name=None, bank_name=None):
    actor = env.actor_from_request()
    return env.run(lambda: bank_account_service.add_bank_account(
        actor, iban=iban, card_number=card_number,
        account_holder_name=account_holder_name, bank_name=bank_name, ip=env.client_ip(),
    ))


@frappe.whitelist()
def verify(bank_account=None):
    actor = env.actor_from_request()
    return env.run(lambda: bank_account_service.verify_bank_account(
        actor, bank_account, ip=env.client_ip(),
    ))


@frappe.whitelist()
def list_accounts():
    actor = env.actor_from_request()
    return env.run(lambda: bank_account_service.list_bank_accounts(actor))
