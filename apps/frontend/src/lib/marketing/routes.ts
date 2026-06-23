/**
 * Canonical entry points from the public marketing site into the authenticated
 * web app.
 *
 * The app is gated behind OTP auth at `/app/login` (src/app/app/login/page.tsx),
 * which handles BOTH register and login. Every "start investing" and "sign in"
 * CTA therefore lands there. We attach a `source` query param for attribution
 * only — the login page ignores unknown params, so NO backend change is needed.
 */

/** The authenticated app's auth/entry screen (anonymous-reachable). */
export const APP_ENTRY = "/app/login";

/** The app dashboard (post-auth landing). */
export const APP_HOME = "/app/home";

/** Build the app-entry URL with a marketing attribution source. */
export function appEntry(source: string): string {
  const query = new URLSearchParams({ source }).toString();
  return `${APP_ENTRY}?${query}`;
}

/** Public marketing routes — single source of truth for nav, footer, sitemap. */
export const MARKETING_ROUTES = {
  home: "/",
  howItWorks: "/how-it-works",
  gold: "/gold",
  silver: "/silver",
  fees: "/fees",
  security: "/security",
  licenses: "/licenses",
  risks: "/risks",
  faq: "/faq",
  learn: "/learn",
  contact: "/contact",
} as const;

/** Every public path (used by the sitemap). */
export const PUBLIC_PATHS: readonly string[] = Object.values(MARKETING_ROUTES);
