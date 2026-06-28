# sandoghche_core

Frappe v15 backend app for the **Sandoghche** platform.

> **Status: P4 complete + P5A wallet sandbox in code.**
> This app contains canonical DocTypes, immutable ledger services/triggers,
> identity/onboarding services + thin APIs, real app-data/quote reads, and the
> P5A rial wallet sandbox: deposit initiation/verification, ledger-backed
> `DEPOSIT`, mismatch audit/risk, and `Withdrawal Request` + `WITHDRAWAL_HOLD`.
> Real PSP credentials, bank payout dispatch, buy/sell settlement, and deploy
> hardening remain out of scope.

Canonical source of truth: `docs/architecture/000-foundation-contract-v1.1.md`.

## Layers
- **L1 DocTypes** - schema, naming, permissions, canonical state fields.
- **L2 Service Layer** (`sandoghche_core/services/`) - ledger/balance/lock,
  identity/onboarding, quote/app-data, payment/withdrawal sandbox.
- **L3 Whitelisted API** (`sandoghche_core/api/`) - thin envelope wrappers for
  auth/profile/KYC/bank/device, app-data/quotes, and P5A wallet/payment methods.

## Install (requires an existing Frappe v15 bench)
```bash
bench get-app sandoghche_core /path/to/apps/frappe/sandoghche_core
bench --site <site> install-app sandoghche_core
bench --site <site> migrate
```
