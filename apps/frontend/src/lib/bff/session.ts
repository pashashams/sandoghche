import { cookies } from "next/headers";

/**
 * BFF session (boundary 1, docs 006 §2). The browser holds only an opaque,
 * httpOnly cookie pointing at a server-side session record; no customer data or
 * Frappe token is ever exposed to the client.
 *
 * DEV MECHANISM: the session store is an in-process Map — fine for a single
 * Next.js instance in development. Production replaces this with Redis (docs 006
 * §2; P9 hardening). CSRF uses a double-submit token: it lives in the session and
 * is mirrored in a readable cookie that the client echoes via X-CSRF-Token.
 */

export interface BffSession {
  customer: string;
  /** The Frappe Device Session id opened at login. */
  deviceSessionId: string;
  csrf: string;
  kycStatus: string | null;
  kycTier: string | null;
  createdAt: number;
}

const SESSION_COOKIE = "sandoghche_session";
const CSRF_COOKIE = "sandoghche_csrf";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days absolute

// In-process store (dev). Keyed by opaque session id.
const store: Map<string, BffSession> = new Map();

function uuid(): string {
  return globalThis.crypto.randomUUID();
}

const isProd = process.env.NODE_ENV === "production";

export async function createSession(
  data: Omit<BffSession, "csrf" | "createdAt">,
): Promise<BffSession> {
  const id = uuid();
  const csrf = uuid();
  const session: BffSession = { ...data, csrf, createdAt: Date.now() };
  store.set(id, session);

  const jar = await cookies();
  const common = { path: "/", sameSite: "lax" as const, secure: isProd, maxAge: SESSION_TTL_MS / 1000 };
  jar.set(SESSION_COOKIE, id, { ...common, httpOnly: true });
  // Readable by client JS for the double-submit echo (not a secret on its own).
  jar.set(CSRF_COOKIE, csrf, { ...common, httpOnly: false });
  return session;
}

export async function getSession(): Promise<BffSession | null> {
  const jar = await cookies();
  const id = jar.get(SESSION_COOKIE)?.value;
  if (!id) return null;
  const session = store.get(id);
  if (!session) return null;
  if (Date.now() - session.createdAt > SESSION_TTL_MS) {
    store.delete(id);
    return null;
  }
  return session;
}

export async function updateSession(patch: Partial<BffSession>): Promise<void> {
  const jar = await cookies();
  const id = jar.get(SESSION_COOKIE)?.value;
  if (!id) return;
  const session = store.get(id);
  if (session) store.set(id, { ...session, ...patch });
}

export async function destroySession(): Promise<string | null> {
  const jar = await cookies();
  const id = jar.get(SESSION_COOKIE)?.value ?? null;
  if (id) store.delete(id);
  jar.delete(SESSION_COOKIE);
  jar.delete(CSRF_COOKIE);
  return id;
}

/** Verify the double-submit CSRF token on a mutating request. */
export function csrfValid(request: Request, session: BffSession): boolean {
  const header = request.headers.get("x-csrf-token");
  return !!header && header === session.csrf;
}
