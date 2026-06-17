# services/ (L2 Service Layer) -- placeholder

Empty by design in **P1 (schema foundation)**.

Per `004-frappe-architecture.md` the entire financial Service Layer (`ledger_service`, `order_service`, `wallet_service`, `pricing_service`, `fee_service`, `payment_service`, `withdrawal_service`, `kyc_service`, `reconciliation_service`, `state_machine`, `idempotency`, `units`) is built in **P2** after `SCHEMA_FROZEN`. No `settle`, `post_ledger`, `buy`, `sell`, `withdraw`, or callbacks exist yet.
