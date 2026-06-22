# Copyright (c) 2026, Sandoghche
# P2 adjustment primitive. An ADJUSTMENT is an append-only ledger entry that
# REQUIRES reason + actor + reference metadata, and writes one Audit Log
# (I-15). It is still subject to the non-negative guard (I-8 / RRF-03).

from . import ledger_service
from .constants import ASSET_LEDGER, FIAT_LEDGER
from .exceptions import InvalidLedgerEntry


def post_adjustment(*, customer, ledger, signed_amount, reason, reference_doctype,
                    reference_name, actor, idempotency_key, asset_code=None,
                    account=None, enforce_non_negative=True):
    if not reason:
        raise InvalidLedgerEntry("adjustment requires a reason")
    if not actor:
        raise InvalidLedgerEntry("adjustment requires an actor")
    if not reference_doctype or not reference_name:
        raise InvalidLedgerEntry("adjustment requires a reference (I-5)")

    if ledger == FIAT_LEDGER:
        entry = ledger_service.post_fiat_entry(
            customer=customer, signed_amount=signed_amount, entry_type="ADJUSTMENT",
            reference_doctype=reference_doctype, reference_name=reference_name,
            idempotency_key=idempotency_key, enforce_non_negative=enforce_non_negative,
            account=account or "fiat_wallet",
        )
    elif ledger == ASSET_LEDGER:
        if not asset_code:
            raise InvalidLedgerEntry("asset adjustment requires asset_code")
        entry = ledger_service.post_asset_entry(
            customer=customer, asset_code=asset_code, signed_amount=signed_amount,
            entry_type="ADJUSTMENT", reference_doctype=reference_doctype,
            reference_name=reference_name, idempotency_key=idempotency_key,
            enforce_non_negative=enforce_non_negative, account=account,
        )
    else:
        raise InvalidLedgerEntry("unknown ledger: {0}".format(ledger))

    ledger_service.write_audit_log(
        event_type="LEDGER_ADJUSTMENT", actor=actor, customer=customer,
        reference_doctype=ledger, reference_name=entry.name,
        payload={"reason": reason, "reference": [reference_doctype, reference_name],
                 "signed_amount": int(signed_amount)},
    )
    return entry
