# Copyright (c) 2026, Sandoghche
# Phase 6A — Price engine / quote-lock constants. Canonical identifiers only;
# error codes are the Foundation G set (000-foundation-contract-v1.1.md §G),
# reused so the existing Persian map (_envelope, frontend labels) already covers
# them. No float, no financial logic here.

# DocType
QUOTE = "Sandoghche Quote"

# Quote.status lifecycle
QUOTE_ACTIVE = "ACTIVE"
QUOTE_EXPIRED = "EXPIRED"
QUOTE_CANCELLED = "CANCELLED"
QUOTE_USED = "USED"  # reserved for the later order flow; never set in P6A

# Quote.side (P6A supports BUY only)
SIDE_BUY = "BUY"
SIDE_SELL = "SELL"

# Quote.requested_kind
KIND_FIAT = "FIAT"
KIND_ASSET = "ASSET"

# Fee Rule.side values that apply to a BUY quote
BUY_FEE_SIDES = (SIDE_BUY, "BOTH")

# Fail-closed fallbacks when System Config values are missing/zero.
DEFAULT_QUOTE_TTL_SECONDS = 90
DEFAULT_TICK_MAX_AGE_SECONDS = 60

# Canonical Foundation G error codes used by the engine (mapped to Persian in
# _envelope.FOUNDATION_ERROR_FA and the frontend labels).
ERR_AMOUNT_OUT_OF_RANGE = "AMOUNT_OUT_OF_RANGE"
ERR_ASSET_NOT_TRADABLE = "ASSET_NOT_TRADABLE"
ERR_PRICE_UNAVAILABLE = "UPSTREAM_UNAVAILABLE"   # no/stale tick → cannot lock a price
ERR_QUOTE_EXPIRED = "PRICE_SNAPSHOT_EXPIRED"     # an existing quote has expired
ERR_VALIDATION = "VALIDATION_ERROR"
ERR_NOT_FOUND = "NOT_FOUND"
ERR_FORBIDDEN = "FORBIDDEN"
