/**
 * SERVER-ONLY Frappe client boundary (docs 006 §1, §2, §8).
 *
 * The private FRAPPE_BASE_URL and the service token live here, server-side, and
 * MUST NOT reach the browser (no NEXT_PUBLIC_ prefix). Two trust boundaries:
 *   Browser ──(httpOnly session cookie + CSRF)──▶ BFF
 *   BFF ──(service token + X-Sandoghche-Actor [+ HMAC, IP allowlist later])──▶ Frappe
 *
 * In P4 the BFF defaults to the in-process mock backend; this client is used
 * only when IDENTITY_BACKEND=frappe and the config below is present.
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

/** Read the private config from server env. Returns null when not configured. */
export function getFrappeConfig(): FrappeConfig | null {
  const baseUrl = process.env.FRAPPE_BASE_URL;
  const apiKey = process.env.FRAPPE_API_KEY;
  const apiSecret = process.env.FRAPPE_API_SECRET;
  if (!baseUrl || !apiKey || !apiSecret) return null;
  return { baseUrl, apiKey, apiSecret };
}

/** True when financial data should stay mock (always true in P4). */
export function isMockMode(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK_DATA !== "false";
}

export interface FrappeCallMeta {
  /** The customer actor mapped by the BFF (RRF-19). */
  actor?: string;
  ip?: string;
}

/**
 * Call a whitelisted Frappe method and return the canonical envelope our API
 * layer produces. Frappe wraps a method's return value under `message`, so we
 * unwrap that. Network/transport failures map to UPSTREAM_UNAVAILABLE; raw
 * upstream bodies are never forwarded to the browser.
 */
export async function callMethod<T = unknown>(
  method: string,
  params: Record<string, unknown> = {},
  meta: FrappeCallMeta = {},
): Promise<T> {
  const cfg = getFrappeConfig();
  if (!cfg) throw new Error("FRAPPE not configured (server-only).");

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    Authorization: `token ${cfg.apiKey}:${cfg.apiSecret}`,
  };
  if (meta.actor) headers["X-Sandoghche-Actor"] = meta.actor;
  if (meta.ip) headers["X-Forwarded-For"] = meta.ip;

  const res = await fetch(`${cfg.baseUrl}/api/method/${method}`, {
    method: "POST",
    headers,
    body: JSON.stringify(params),
    cache: "no-store",
  });

  const body = (await res.json().catch(() => null)) as { message?: T } | null;
  if (body && typeof body === "object" && "message" in body) {
    return body.message as T;
  }
  // No envelope under `message` → treat as an upstream problem (never leak body).
  throw new Error("UPSTREAM_UNAVAILABLE");
}
