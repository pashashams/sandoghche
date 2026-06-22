# Copyright (c) 2026, Sandoghche and contributors
# For license information, please see license.txt

app_name = "sandoghche_core"
app_title = "Sandoghche Core"
app_publisher = "Sandoghche"
app_description = "Ledger-first, audit-able, asset-agnostic platform backend (schema foundation)."
app_email = "dev@sandoghche.local"
app_license = "mit"

# -----------------------------------------------------------------------------
# P1 = SCHEMA FOUNDATION ONLY.
#
# Intentionally NOT wired here yet (introduced in later phases):
#   * doc_events / financial hooks ........... P2 (ledger immutability throws, RRF-09)
#   * DB triggers (BEFORE UPDATE/DELETE) ..... P2 (true immutability, RRF-09)
#   * scheduler_events / background jobs ..... P2+
#   * override_whitelisted_methods / APIs .... L3, later phases
# No financial business logic exists in this app yet.
# -----------------------------------------------------------------------------

# Fixtures imported on `bench migrate` (canonical roles + GOLD18 Asset Product).
fixtures = [
	{
		"dt": "Role",
		"filters": [["name", "in", [
			"Compliance Officer", "KYC Reviewer", "Treasury Officer",
			"Finance Approver", "Pricing Operator", "Support Agent",
			"Operations Viewer", "Service Account",
		]]],
	},
	{"dt": "Asset Product", "filters": [["asset_code", "=", "GOLD18"]]},
]

# Schema guards that must exist on fresh install AND every migrate:
#   - composite (customer, asset_code) index on both ledgers (Gate B)
#   - DB immutability triggers on ledger/audit/price tables (Gate C, ADR-0006 L4)
# Idempotent; no financial logic. See sandoghche_core/setup.py.
after_install = "sandoghche_core.setup.ensure_schema_guards"
after_migrate = "sandoghche_core.setup.ensure_schema_guards"
