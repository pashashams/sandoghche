# Copyright (c) 2026, Sandoghche
# P2 reversal primitive (I-9, RRF-03). A reversal is a NEW opposite entry that
# references the original via reversal_of; the original is never mutated or
# deleted. A reversal that would drive the balance negative is rejected (RRF-03).

import frappe
from frappe.utils import now_datetime

from . import ledger_service
from .constants import ASSET_LEDGER, FIAT_LEDGER
from .exceptions import ReversalError


def reverse_ledger_entry(ledger, name, *, reason, actor, idempotency_key=None):
    if ledger not in (FIAT_LEDGER, ASSET_LEDGER):
        raise ReversalError("unknown ledger: {0}".format(ledger))
    if not reason:
        raise ReversalError("reason is required for a reversal")
    if not actor:
        raise ReversalError("actor is required for a reversal")

    original = frappe.get_doc(ledger, name)
    if original.docstatus != 1:
        raise ReversalError("can only reverse a posted (submitted) entry")
    if original.entry_type == "REVERSAL":
        raise ReversalError("cannot reverse a reversal (I-9)")

    key = idempotency_key or "REV:{0}".format(name)
    entry = ledger_service._post_entry(
        ledger,
        customer=original.customer,
        account=original.account,
        asset_code=original.asset_code,
        signed_amount=-int(original.signed_amount),
        entry_type="REVERSAL",
        reference_doctype=original.reference_doctype or ledger,
        reference_name=original.reference_name or name,
        idempotency_key=key,
        posting_datetime=now_datetime(),
        enforce_non_negative=True,   # RRF-03: never reverse into a negative balance
        reversal_of=name,
    )
    ledger_service.write_audit_log(
        event_type="LEDGER_REVERSAL", actor=actor, customer=original.customer,
        reference_doctype=ledger, reference_name=name,
        payload={"reason": reason, "reversed_entry": name,
                 "signed_amount": -int(original.signed_amount)},
    )
    return entry
