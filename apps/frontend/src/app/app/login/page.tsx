import type { Metadata } from "next";
import { LoginView } from "./LoginView";
import { loginHintForSource, validateReturnPath } from "@/lib/auth/loginContext";

export const metadata: Metadata = {
  title: "ورود به صندوقچه",
};

/**
 * Login entry. Server component: reads the marketing `source` (→ a fixed
 * contextual hint, frontend-only) and an optional whitelisted `return` path,
 * then renders the client login view. OTP/auth logic lives in LoginView and is
 * unchanged.
 */
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const hint = loginHintForSource(sp.source);
  const returnTo = validateReturnPath(sp.return);

  return <LoginView hint={hint} returnTo={returnTo} />;
}
