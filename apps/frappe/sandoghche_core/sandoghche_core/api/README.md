# api/ (L3 Whitelisted API)

Thin `@frappe.whitelist` wrappers around the Service Layer. Methods parse actor
context from the BFF request, call services, and return the canonical envelope.

Current families:
- `auth.py`, `profile.py`, `kyc.py`, `bank_accounts.py`, `device_sessions.py`
  for P4 identity/onboarding.
- `app_data.py` for real read models: wallet, assets, dashboard, transactions.
- `quotes.py` for P6A BUY quote preview/lock.
- `payments.py` for P5A sandbox deposit initiation/verification.
- `wallet.py` for P5A withdrawal request + HOLD.

No buy/sell settlement or production PSP callback API is implemented here yet.
