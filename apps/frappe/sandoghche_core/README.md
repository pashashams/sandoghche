# sandoghche_core

Frappe v15 backend app for the **Sandoghche** platform.

> **Status: P1 - schema foundation only (`SCHEMA_FROZEN` target).**
> This app currently contains **DocType schemas, naming, links, permissions,
> canonical roles, and the GOLD18 Asset Product fixture only**. There is **no
> financial business logic, no ledger posting, no wallet/trade/payment/withdrawal
> execution, no DB triggers, and no API endpoints** yet. Those arrive in P2+ per
> `docs/planning/000-phase-plan.md`.

Canonical source of truth: `docs/architecture/000-foundation-contract-v1.1.md`.

## Layers (only L1 exists in P1)
- **L1 DocTypes** - schema, naming, structural validation. No financial logic. (this app, P1)
- **L2 Service Layer** (`sandoghche_core/services/`) - empty placeholder; built in P2.
- **L3 Whitelisted API** (`sandoghche_core/api/`) - empty placeholder; later phases.

## Install (requires an existing Frappe v15 bench)
```bash
bench get-app sandoghche_core /path/to/apps/frappe/sandoghche_core
bench --site <site> install-app sandoghche_core
bench --site <site> migrate
```
