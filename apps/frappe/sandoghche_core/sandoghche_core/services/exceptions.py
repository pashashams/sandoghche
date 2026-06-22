# Copyright (c) 2026, Sandoghche
# P2 Service Layer exceptions. Subclass frappe.ValidationError so they map to
# HTTP/VALIDATION_ERROR cleanly in later phases (Foundation G).

import frappe


class LedgerError(frappe.ValidationError):
    """Base class for ledger Service Layer errors."""


class InvalidLedgerEntry(LedgerError):
    """Entry violates structural rules (I-5, I-11, non-zero int, key present)."""


class InsufficientBalance(LedgerError):
    """Debit/reversal would drive balance below zero (I-8 / RRF-03)."""


class ReversalError(LedgerError):
    """Reversal precondition failed (I-9)."""


class ImmutableLedgerError(LedgerError):
    """Attempt to mutate an immutable posted entry (I-1)."""
