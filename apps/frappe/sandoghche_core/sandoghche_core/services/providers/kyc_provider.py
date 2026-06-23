# Copyright (c) 2026, Sandoghche
# P4 KYC provider (Shahkar-style mobile↔national-id match). Mock/sandbox only.

import uuid

from ..identity_constants import KYC_FAIL, KYC_PASS, KYC_PENDING_REVIEW


class KycProvider:
    """Interface for identity verification (docs 005 §2)."""

    def verify_mobile_ownership(self, mobile, national_id):  # pragma: no cover
        raise NotImplementedError

    def verify_identity(self, mobile, national_id):  # pragma: no cover
        raise NotImplementedError


class MockKycProvider(KycProvider):
    """Deterministic sandbox KYC. Rules (documented for tests):
      - national_id "0000000000" -> FAIL
      - national_id "1111111111" -> PENDING_REVIEW (manual review)
      - otherwise               -> PASS
    No real Shahkar call is made. Input validity (length/checksum) is enforced
    upstream in kyc_service before reaching the provider."""

    name = "MOCK"

    FAIL_ID = "0000000000"
    PENDING_ID = "1111111111"

    def verify_mobile_ownership(self, mobile, national_id):
        result = self.verify_identity(mobile, national_id)
        return {"matched": result["result"] == KYC_PASS, **result}

    def verify_identity(self, mobile, national_id):
        if national_id == self.FAIL_ID:
            result = KYC_FAIL
            reason = "mock: national_id flagged as not matching"
        elif national_id == self.PENDING_ID:
            result = KYC_PENDING_REVIEW
            reason = "mock: requires manual review"
        else:
            result = KYC_PASS
            reason = "mock: mobile/national_id match"
        return {
            "result": result,
            "reason": reason,
            "provider": self.name,
            "provider_reference": "kyc_" + uuid.uuid4().hex[:16],
        }
