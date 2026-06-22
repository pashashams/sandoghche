/**
 * SERVER-ONLY Frappe client boundary (docs 006 §1, §2, §8).
 *
 * In P3 this is a STUB — it is never actually called; the BFF routes return mock
 * data. It exists to pin the architecture: the private FRAPPE_BASE_URL and the
 * service token live here, server-side, and MUST NOT reach the browser (no
 * NEXT_PUBLIC_ prefix). P4+ implements the two trust boundaries:
 *   Browser ──(httpOnly session cookie + CSRF)──▶ BFF
 *   BFF ──(service token + HMAC(actor) + IP allowlist)──▶ Frappe
 */

// Hard guard: importing this on the client is a defect.
if (typeof window !== "undefined") {
  throw new Error("frappeClient is server-only and must never run in the browser.");
}

interface FrappeConfig {
  baseUrl: string;
  apiKey: string;
  apiSecret: string;
}

/** Read the private config from server env. Returns null in P3 (mock mode). */
export function getFrappeConfig(): FrappeConfig | null {
  const baseUrl = process.env.FRAPPE_BASE_URL;
  const apiKey = process.env.FRAPPE_API_KEY;
  const apiSecret = process.env.FRAPPE_API_SECRET;
  if (!baseUrl || !apiKey || !apiSecret) return null;
  return { baseUrl, apiKey, apiSecret };
}

/** True when running mock-only (the P3 default). */
export function isMockMode(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK_DATA !== "false";
}

/**
 * Placeholder for the future whitelisted call into Frappe's Service Layer.
 * Intentionally not implemented in P3.
 */
export async function callFrappe(): Promise<never> {
  throw new Error(
    "P3 is mock-only: no real Frappe call is implemented yet (see docs 006).",
  );
}
