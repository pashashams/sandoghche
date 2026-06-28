import type { ApiEnvelope } from "@/lib/types";
import { errorMessageFa } from "@/lib/labels";

/**
 * Browser → BFF client (same-origin only). Calls the Next.js BFF route handlers,
 * never Frappe directly. Unwraps the canonical envelope and turns error codes
 * into Persian messages (docs 006 §5). P3 pages mostly read mock data on the
 * server; this is the seam the client components will use from P4 onward.
 */
export class BffError extends Error {
  constructor(
    public code: string,
    message: string,
    public field: string | null = null,
  ) {
    super(message);
    this.name = "BffError";
  }
}

function unwrap<T>(body: ApiEnvelope<T>): T {
  if (!body.ok) {
    throw new BffError(
      body.error.code,
      errorMessageFa(body.error.code) || body.error.message,
      body.error.field,
    );
  }
  return body.data;
}

export async function bffGet<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { Accept: "application/json", ...init?.headers },
  });
  return unwrap<T>((await res.json()) as ApiEnvelope<T>);
}

/** Read the double-submit CSRF token from the readable cookie. */
export function readCsrfToken(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)sandoghche_csrf=([^;]+)/);
  return match ? decodeURIComponent(match[1]!) : null;
}

/** POST JSON to a BFF route, attaching the CSRF token for mutations. */
export async function bffPost<T>(
  path: string,
  payload?: unknown,
  init?: RequestInit,
): Promise<T> {
  const csrf = readCsrfToken();
  const res = await fetch(path, {
    method: "POST",
    ...init,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(csrf ? { "X-CSRF-Token": csrf } : {}),
      ...init?.headers,
    },
    body: payload !== undefined ? JSON.stringify(payload) : undefined,
  });
  return unwrap<T>((await res.json()) as ApiEnvelope<T>);
}

/** DELETE a BFF resource, attaching the CSRF token (mutation). */
export async function bffDelete<T>(path: string, init?: RequestInit): Promise<T> {
  const csrf = readCsrfToken();
  const res = await fetch(path, {
    method: "DELETE",
    ...init,
    headers: {
      Accept: "application/json",
      ...(csrf ? { "X-CSRF-Token": csrf } : {}),
      ...init?.headers,
    },
  });
  return unwrap<T>((await res.json()) as ApiEnvelope<T>);
}
