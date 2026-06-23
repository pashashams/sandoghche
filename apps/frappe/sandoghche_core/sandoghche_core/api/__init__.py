# Whitelisted API Layer (L3) package.
# P4 adds identity/onboarding endpoints only (thin wrappers over the Service
# Layer): auth (OTP), profile, kyc, bank, device. Financial endpoints
# (wallet/deposit/withdraw/trade) arrive in P5+. See `_envelope.py` for the
# canonical response envelope and error mapping (docs 006 §5).
