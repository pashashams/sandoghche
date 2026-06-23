"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { bffGet } from "@/lib/bff/apiClient";
import type { SessionInfo } from "@/lib/bff/identityTypes";

/**
 * Client session context. Loads the customer-safe session snapshot from the BFF
 * (/api/auth/session) and exposes it for gating (KYC chip, CTAs) and for pages
 * that need the auth state. Holds no secret — only what the browser may know.
 * Financial data is unaffected; it stays mock in P4.
 */

const UNAUTHENTICATED: SessionInfo = {
  authenticated: false,
  customer: null,
  kyc_status: null,
  kyc_tier: null,
  csrf_token: null,
};

interface SessionState extends SessionInfo {
  loading: boolean;
  refresh: () => Promise<void>;
}

const SessionContext = createContext<SessionState | null>(null);

export function useSession(): SessionState {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within <SessionProvider>");
  return ctx;
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [info, setInfo] = useState<SessionInfo>(UNAUTHENTICATED);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const next = await bffGet<SessionInfo>("/api/auth/session");
      setInfo(next);
    } catch {
      setInfo(UNAUTHENTICATED);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <SessionContext.Provider value={{ ...info, loading, refresh }}>
      {children}
    </SessionContext.Provider>
  );
}
