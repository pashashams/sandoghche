/**
 * Fixed reference "now" for deterministic mock data. Using a constant (instead
 * of Date.now) keeps relative times stable across server/client renders, so the
 * unified timeline never produces a hydration mismatch.
 *
 * P3 is MOCK-ONLY. Nothing here touches a real backend, ledger, or payment.
 */
export const MOCK_NOW = "2026-06-22T14:32:00+03:30";
