# Copyright (c) 2026, Sandoghche
# P4 OTP delivery provider. The provider only DELIVERS a code (SMS); generation,
# storage, TTL and rate-limiting live in otp_service. Mock = no real SMS.

import uuid


class OtpProvider:
    """Interface for OTP/SMS delivery (docs 005 §2)."""

    def send_otp(self, mobile, code):  # pragma: no cover - interface
        raise NotImplementedError


class MockOtpProvider(OtpProvider):
    """Sandbox OTP delivery. Does not send a real SMS. Returns a provider ref for
    audit/idempotency. In a dev/test context the caller may surface the code via
    a debug channel; the provider itself never persists or echoes the code."""

    name = "MOCK"

    def send_otp(self, mobile, code):
        # No-op delivery. A real adapter would call an SMS gateway here.
        return {"provider": self.name, "provider_reference": "otp_" + uuid.uuid4().hex[:16]}
