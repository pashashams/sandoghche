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


# ── Identity / onboarding (P4) ───────────────────────────────────────────────


class IdentityError(frappe.ValidationError):
    """Base for identity/onboarding errors. Carries a canonical `code` so the
    API/BFF can map to the Persian message table (Foundation G + identity codes).
    The raw message is for logs only; never surfaced verbatim to the user."""

    def __init__(self, code, message=None):
        self.code = code
        super().__init__(message or code)


class OtpError(IdentityError):
    """OTP request/verify failed (invalid / expired / too many / cooldown)."""


class PermissionScopeError(IdentityError):
    """Actor tried to access a resource that is not theirs (RRF-19)."""


class ProviderError(IdentityError):
    """A mock/sandbox provider rejected the request (KYC / bank verification)."""


# ── Wallet payments / withdrawals (P5A) ──────────────────────────────────────


class PaymentError(IdentityError):
    """Wallet ingress/egress failed with a canonical Foundation G code."""


# ── Price engine / quote lock (P6A) ──────────────────────────────────────────


class QuoteError(IdentityError):
    """A quote could not be created or read. Carries a canonical Foundation G code
    (e.g. UPSTREAM_UNAVAILABLE for a stale/missing price, AMOUNT_OUT_OF_RANGE,
    ASSET_NOT_TRADABLE, PRICE_SNAPSHOT_EXPIRED) so the API/BFF map it to Persian.
    NEVER raised for KYC/wallet readiness — a preview is allowed; readiness is
    surfaced as data, not an error."""
