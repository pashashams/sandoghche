import type { ApiError, ApiSuccess } from "@/lib/types";

/**
 * Canonical BFF response envelope (docs 006 §5). Every BFF route returns this
 * shape so the browser never sees a raw Frappe payload or traceback.
 */

function requestId(): string {
  // Web Crypto is available in the Next.js server runtime.
  const uuid = globalThis.crypto?.randomUUID?.() ?? "00000000";
  return `req_${uuid.replace(/-/g, "").slice(0, 16)}`;
}

export function ok<T>(data: T, idempotentReplay = false): ApiSuccess<T> {
  return {
    ok: true,
    data,
    request_id: requestId(),
    meta: { idempotent_replay: idempotentReplay },
  };
}

export function fail(
  code: string,
  message: string,
  field: string | null = null,
): ApiError {
  return {
    ok: false,
    error: { code, message, field },
    request_id: requestId(),
  };
}
