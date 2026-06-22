# Copyright (c) 2026, Sandoghche
# P2 derived-balance helpers. Truth is always SUM(signed_amount) over posted
# (docstatus=1) entries (I-2). No stored editable balance exists.

import frappe

from .constants import ASSET_LEDGER, FIAT_LEDGER, RIAL
from .exceptions import InsufficientBalance


def _derived(ledger, customer, asset_code):
    val = frappe.db.sql(
        "SELECT COALESCE(SUM(signed_amount), 0) FROM `tab{0}` "
        "WHERE customer=%s AND asset_code=%s AND docstatus=1".format(ledger),
        (customer, asset_code),
    )[0][0]
    return int(val)


def get_derived_fiat_balance(customer):
    """SUM of the customer's RIAL ledger (I-2)."""
    return _derived(FIAT_LEDGER, customer, RIAL)


def get_derived_asset_balance(customer, asset_code):
    """SUM of the customer's asset ledger for one asset_code (I-2)."""
    return _derived(ASSET_LEDGER, customer, asset_code)


def active_reservations(customer, asset_code):
    """Off-ledger reservations subtracted from derived balance (I-16).

    P2 scope: WITHDRAWAL_HOLD is modelled as a posted ledger entry (RRF-01), so
    held funds are ALREADY reflected in derived_balance. The remaining off-ledger
    reservation source — CONFIRMED-but-unsettled Trade Orders (RRF-02) — is
    introduced with the order/settlement flow in P7. Until then this is 0, and
    spendable == derived_balance. This function is the canonical extension point.
    """
    return 0


def get_spendable_balance(customer, asset_code=RIAL):
    """I-16: spendable = derived_balance - active_reservations."""
    if asset_code == RIAL:
        derived = get_derived_fiat_balance(customer)
    else:
        derived = get_derived_asset_balance(customer, asset_code)
    return derived - active_reservations(customer, asset_code)


def assert_can_debit(customer, asset_code, magnitude):
    """I-8 guard: reject a debit of `magnitude` (>0) exceeding spendable balance.

    MUST be called under the customer's Balance Lock (ADR-0005).
    """
    if magnitude <= 0:
        return
    if get_spendable_balance(customer, asset_code) < magnitude:
        raise InsufficientBalance(
            "insufficient spendable balance for {0} (I-8)".format(asset_code)
        )
