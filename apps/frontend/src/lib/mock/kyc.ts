import type { KycStatus } from "@/lib/types";

/** Verified T1 customer (the default happy-path mock). */
export const mockKyc: KycStatus = {
  status: "VERIFIED",
  tier: "T1",
};

/** Unverified customer — drives the «تکمیل احراز» CTA and soft locks. */
export const mockKycUnverified: KycStatus = {
  status: "UNVERIFIED",
  tier: "T0",
};

/** Pending review — explicit PENDING state, not a silent gap. */
export const mockKycPending: KycStatus = {
  status: "PENDING",
  tier: "T0",
};
