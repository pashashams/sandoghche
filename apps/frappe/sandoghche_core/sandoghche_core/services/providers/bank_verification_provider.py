# Copyright (c) 2026, Sandoghche
# P4 bank verification provider (Finnotech-style ownership check). Mock only.

import uuid

from ..identity_constants import KYC_PASS


class BankVerificationProvider:
    """Interface for bank account ownership verification (docs 005 §2)."""

    def verify_iban_ownership(self, account_holder_name, iban, national_id):  # pragma: no cover
        raise NotImplementedError

    def verify_card_ownership(self, account_holder_name, card_number, national_id):  # pragma: no cover
        raise NotImplementedError

    def resolve_card_to_iban(self, card_number):  # pragma: no cover
        raise NotImplementedError


class MockBankVerificationProvider(BankVerificationProvider):
    """Deterministic sandbox bank verification. Rules (documented for tests):
      - IBAN whose last 4 digits are '0000' -> not verified
      - otherwise                            -> verified, holder name echoed
    (The rule must be expressible in a digits-only IBAN, IR + 24 digits.)
    No real bank/Finnotech call is made. The full card PAN is never stored
    (docs 005 §5); only the masked form is persisted upstream."""

    name = "MOCK"

    def verify_iban_ownership(self, account_holder_name, iban, national_id):
        verified = not (iban or "").endswith("0000")
        return {
            "verified": verified,
            "holder_name": account_holder_name,
            "reason": "mock: iban ownership " + ("matched" if verified else "not matched"),
            "provider": self.name,
            "provider_reference": "bank_" + uuid.uuid4().hex[:16],
        }

    def verify_card_ownership(self, account_holder_name, card_number, national_id):
        verified = "0000" not in (card_number or "")
        return {
            "verified": verified,
            "holder_name": account_holder_name,
            "reason": "mock: card ownership check",
            "provider": self.name,
            "provider_reference": "card_" + uuid.uuid4().hex[:16],
        }

    def resolve_card_to_iban(self, card_number):
        # Deterministic fake mapping for sandbox flows.
        suffix = (card_number or "")[-4:].rjust(4, "0")
        return {
            "iban": "IR000000000000000000" + suffix,
            "result": KYC_PASS,
            "provider": self.name,
            "provider_reference": "c2i_" + uuid.uuid4().hex[:16],
        }
