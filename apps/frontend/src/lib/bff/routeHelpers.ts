import { NextResponse } from "next/server";
import { errorMessageFa } from "@/lib/labels";
import { ok as okEnvelope } from "./envelope";
import { BackendError } from "./identityBackend";
import { csrfValid, getSession, type BffSession } from "./session";
import { clientIp } from "./rateLimit";
import type { RequestMeta } from "./identityBackend";

const STATUS_FOR_CODE: Record<string, number> = {
  UNAUTHENTICATED: 401,
  CSRF_INVALID: 403,
  FORBIDDEN: 403,
  KYC_TIER_REQUIRED: 403,
  RISK_BLOCKED: 403,
  NOT_FOUND: 404,
  OTP_INVALID: 422,
  OTP_EXPIRED: 422,
  MOBILE_INVALID: 422,
  NATIONAL_ID_INVALID: 422,
  IBAN_INVALID: 422,
  KYC_ALREADY_VERIFIED: 422,
  BANK_VERIFY_FAILED: 422,
  BANK_NOT_VERIFIED: 422,
  PAYMENT_VERIFY_FAILED: 422,
  PAYMENT_AMOUNT_MISMATCH: 409,
  PAYMENT_ALREADY_FINAL: 409,
  VALIDATION_ERROR: 422,
  AMOUNT_OUT_OF_RANGE: 422,
  INSUFFICIENT_FIAT_BALANCE: 422,
  INSUFFICIENT_ASSET_BALANCE: 422,
  OTP_TOO_MANY: 429,
  OTP_COOLDOWN: 429,
  RATE_LIMITED: 429,
  UPSTREAM_UNAVAILABLE: 503,
  INTERNAL_ERROR: 500,
};

export function jsonOk<T>(data: T, idempotentReplay = false): NextResponse {
  return NextResponse.json(okEnvelope(data, idempotentReplay));
}

export function jsonError(code: string, field: string | null = null): NextResponse {
  const status = STATUS_FOR_CODE[code] ?? 400;
  return NextResponse.json(
    {
      ok: false,
      error: { code, message: errorMessageFa(code), field },
      request_id: `req_${globalThis.crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`,
    },
    { status, headers: code === "RATE_LIMITED" ? { "Retry-After": "60" } : undefined },
  );
}

/** Wrap a handler: map BackendError → envelope, never leak a stack. */
export async function handle(fn: () => Promise<NextResponse>): Promise<NextResponse> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof BackendError) return jsonError(err.code, err.field);
    console.error("[bff] unhandled error:", err);
    return jsonError("INTERNAL_ERROR");
  }
}

/** Require an authenticated session; returns it or an error response. */
export async function requireSession(): Promise<
  { session: BffSession } | { response: NextResponse }
> {
  const session = await getSession();
  if (!session) return { response: jsonError("UNAUTHENTICATED") };
  return { session };
}

/** Require session + valid CSRF for a mutation. */
export async function requireMutation(
  request: Request,
): Promise<{ session: BffSession } | { response: NextResponse }> {
  const res = await requireSession();
  if ("response" in res) return res;
  if (!csrfValid(request, res.session)) return { response: jsonError("CSRF_INVALID") };
  return res;
}

export function requestMeta(request: Request): RequestMeta {
  return {
    ip: clientIp(request),
    userAgent: request.headers.get("user-agent") ?? undefined,
  };
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
