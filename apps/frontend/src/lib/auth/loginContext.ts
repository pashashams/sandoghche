/**
 * Frontend-only login context derived from the URL.
 *
 * - `?source=` is a marketing attribution tag. It NEVER calls analytics or a
 *   backend and is never rendered raw — it only selects one of a few fixed
 *   Persian hints (whitelist by keyword; anything unknown → default hint).
 * - `?return=` is an optional post-login destination, whitelisted to internal
 *   app paths only (never an external redirect; default `/app/home`).
 */

/** Internal app paths a post-login redirect is allowed to land on. */
export const ALLOWED_RETURN_PATHS = [
  "/app/home",
  "/app/assets",
  "/app/buy",
  "/app/sell",
  "/app/wallet",
  "/app/orders",
  "/app/transactions",
  "/app/profile",
  "/app/kyc",
  "/app/security",
  "/app/support",
] as const;

export const DEFAULT_RETURN_PATH = "/app/home";

/** Validate a raw `return` param to an allowed internal path (else the default). */
export function validateReturnPath(raw: string | string[] | undefined): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value && (ALLOWED_RETURN_PATHS as readonly string[]).includes(value)
    ? value
    : DEFAULT_RETURN_PATH;
}

const HINTS = {
  gold: "بعد از ورود می‌توانید مسیر خرید طلا را از داشبورد شروع کنید.",
  silver: "بعد از ورود می‌توانید مسیر خرید نقره را از داشبورد شروع کنید.",
  calculator: "مبلغ محاسبه‌شده تقریبی است؛ قیمت نهایی داخل وب‌اپ تأیید می‌شود.",
  default: "بعد از ورود، داشبورد صندوقچه مسیرهای اصلی را به شما نشان می‌دهد.",
} as const;

/**
 * Map a (possibly unknown) marketing `source` to a fixed contextual hint.
 * Whitelist by keyword so both the documented sources (e.g. `marketing_gold`)
 * and the in-code variants (e.g. `marketing_gold_hero`) resolve correctly.
 */
export function loginHintForSource(raw: string | string[] | undefined): string {
  const first = Array.isArray(raw) ? raw[0] : raw;
  const s = (first ?? "").toLowerCase();
  if (s.includes("calculator") || s.includes("calc")) return HINTS.calculator;
  if (s.includes("gold")) return HINTS.gold;
  if (s.includes("silver")) return HINTS.silver;
  return HINTS.default;
}
