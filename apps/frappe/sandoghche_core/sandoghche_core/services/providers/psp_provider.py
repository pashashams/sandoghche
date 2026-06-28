# Copyright (c) 2026, Sandoghche
# P5A PSP provider abstraction. Sandbox-only: no production credentials, no
# network calls, and no customer money movement outside payment_service.

import uuid


class PspProvider:
    name = "SANDBOX"

    def initiate_deposit(self, *, payment_name, amount_rial, customer):
        raise NotImplementedError

    def verify_deposit(
        self,
        *,
        authority,
        expected_amount_rial,
        simulated_status=None,
        simulated_amount_rial=None,
    ):
        raise NotImplementedError


class MockPspProvider(PspProvider):
    name = "SANDBOX"

    def initiate_deposit(self, *, payment_name, amount_rial, customer):
        authority = "sdg_" + uuid.uuid4().hex[:18]
        return {
            "gateway": self.name,
            "authority": authority,
            "payment_url": "sandbox://payment/{0}".format(authority),
        }

    def verify_deposit(
        self,
        *,
        authority,
        expected_amount_rial,
        simulated_status=None,
        simulated_amount_rial=None,
    ):
        verified_amount = (
            int(simulated_amount_rial)
            if simulated_amount_rial is not None
            else int(expected_amount_rial or 0)
        )
        if simulated_status == "FAILED" or str(authority or "").endswith("_fail"):
            return {
                "verified": False,
                "status": "FAILED",
                "verified_amount_rial": verified_amount,
                "ref_id": None,
            }
        return {
            "verified": True,
            "status": "SUCCEEDED",
            "verified_amount_rial": verified_amount,
            "ref_id": "ref_" + uuid.uuid4().hex[:18],
        }
