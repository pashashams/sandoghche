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

export async function bffGet<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { Accept: "application/json", ...init?.headers },
  });
  const body = (await res.json()) as ApiEnvelope<T>;
  if (!body.ok) {
    throw new BffError(
      body.error.code,
      errorMessageFa(body.error.code) || body.error.message,
      body.error.field,
    );
  }
  return body.data;
}
