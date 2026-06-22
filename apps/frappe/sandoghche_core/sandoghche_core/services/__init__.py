# Copyright (c) 2026, Sandoghche
# Service Layer (L2) — P2 immutable ledger foundation.
#
# Modules: ledger_service (single write point), balance_service, lock_service
# (Balance Lock mutex), idempotency_service, reversal_service, adjustment_service,
# constants, exceptions. All financial logic lives here; DocType controllers (L1)
# stay schema-only. Higher flows (deposit/withdrawal/trade) arrive in P5/P7 and
# compose these generic primitives — no buy/sell/payment logic exists here yet.
