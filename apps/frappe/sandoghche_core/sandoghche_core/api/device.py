# Copyright (c) 2026, Sandoghche
# P4 device session API (L3). Thin wrappers over device_session_service.

import frappe

from sandoghche_core.services import device_session_service
from . import _envelope as env


@frappe.whitelist()
def list_sessions(current_session=None):
    actor = env.actor_from_request()
    return env.run(lambda: device_session_service.list_sessions(actor, current_session))


@frappe.whitelist()
def revoke(session_id=None):
    actor = env.actor_from_request()
    return env.run(lambda: device_session_service.revoke_session(actor, session_id, ip=env.client_ip()))


@frappe.whitelist()
def revoke_all(except_session=None):
    actor = env.actor_from_request()
    return env.run(lambda: device_session_service.revoke_all(actor, except_session, ip=env.client_ip()))
