/**
 * Lightweight BFF rate limit (docs 006 §4) — a fixed-window counter per key.
 * DEV MECHANISM: in-process Map. Production centralizes this in Redis so limits
 * hold across instances. Used as a first choke point in front of OTP endpoints;
 * the Frappe Service Layer enforces the authoritative limit as well.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets: Map<string, Bucket> = new Map();

export interface RateResult {
  ok: boolean;
  retryAfter: number; // seconds until the window resets
}

export function rateLimit(key: string, max: number, windowSeconds: number): RateResult {
  const now = Date.now();
  const existing = buckets.get(key);
  if (!existing || now > existing.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return { ok: true, retryAfter: 0 };
  }
  if (existing.count >= max) {
    return { ok: false, retryAfter: Math.ceil((existing.resetAt - now) / 1000) };
  }
  existing.count += 1;
  return { ok: true, retryAfter: 0 };
}

/** Derive a best-effort client IP from forwarded headers (proxy-aware). */
export function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}
