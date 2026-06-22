# Copyright (c) 2026, Sandoghche
# P2 Service Layer (L2) — canonical constants. Aligned to Foundation Contract v1.1.
# No float for money/asset anywhere; all amounts are integers (rial / micro-gram).

# Foundation C
GRAM_IN_BASE = 1_000_000  # micro-grams per gram

# Asset / ledger identifiers (Foundation A/D)
RIAL = "RIAL"
FIAT_LEDGER = "Fiat Wallet Ledger"
ASSET_LEDGER = "Asset Ledger"
FIAT_ACCOUNT = "fiat_wallet"  # conceptual container (intentional Data, Foundation D)
BALANCE_LOCK = "Balance Lock"
AUDIT_LOG = "Audit Log"

MAX_KEY_LEN = 140  # idempotency_key length cap (RRF-12)

# entry_type sets (Foundation F)
FIAT_ENTRY_TYPES = frozenset({
    "DEPOSIT", "WITHDRAWAL", "WITHDRAWAL_HOLD", "TRADE_BUY_DEBIT",
    "TRADE_SELL_CREDIT", "FEE", "REVERSAL", "ADJUSTMENT",
})
ASSET_ENTRY_TYPES = frozenset({
    "TRADE_BUY_CREDIT", "TRADE_SELL_DEBIT", "REVERSAL", "ADJUSTMENT",
})

# DB-level immutability (ADR-0006 L4). Submittable: blocked once docstatus=1.
# Append-only Price Tick: never updated/deleted (not submittable).
IMMUTABLE_SUBMITTABLE = ("Fiat Wallet Ledger", "Asset Ledger", "Audit Log", "Price Snapshot")
IMMUTABLE_APPEND_ONLY = ("Price Tick",)
IMMUTABLE_SIGNAL = "SANDOGHCHE_IMMUTABLE"
