# Copyright (c) 2026, Sandoghche
# P4 profile API (L3). Thin wrappers; actor scoping enforced in the Service Layer.

import frappe

from sandoghche_core.services import identity_service
from . import _envelope as env


@frappe.whitelist()
def get_me():
    actor = env.actor_from_request()
    return env.run(lambda: identity_service.profile_view(actor))


@frappe.whitelist()
def update_me(full_name=None, email=None):
    actor = env.actor_from_request()
    return env.run(
        lambda: identity_service.update_profile(actor, full_name=full_name, email=email)
    )
