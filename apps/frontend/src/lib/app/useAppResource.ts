"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "@/components/session/SessionProvider";

/**
 * Session-aware data hook for authenticated app surfaces (Phase 5). Centralizes
 * the load/auth/error lifecycle every app panel needs so pages stay thin and
 * consistent (the same shape KycPanel/SecurityPanel implement inline):
 *
 *   loading → unauthenticated → error → ready, with a `reload` for retry.
 *
 * `fetcher` MUST be referentially stable (a module-level function from
 * `@/lib/app/api`, or wrapped in the caller's own `useCallback`) so the effect
 * does not refetch on every render.
 */
export type AppResource<T> =
  | { status: "loading" }
  | { status: "unauthenticated" }
  | { status: "error"; reload: () => void }
  | { status: "ready"; data: T; reload: () => void };

export function useAppResource<T>(fetcher: () => Promise<T>): AppResource<T> {
  const session = useSession();
  const [state, setState] = useState<{ data: T | null; error: boolean; loading: boolean }>({
    data: null,
    error: false,
    loading: true,
  });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: false }));
    try {
      const data = await fetcher();
      setState({ data, error: false, loading: false });
    } catch {
      setState({ data: null, error: true, loading: false });
    }
  }, [fetcher]);

  useEffect(() => {
    if (session.authenticated) void load();
  }, [session.authenticated, load]);

  if (session.loading) return { status: "loading" };
  if (!session.authenticated) return { status: "unauthenticated" };
  if (state.loading) return { status: "loading" };
  if (state.error || state.data === null) return { status: "error", reload: () => void load() };
  return { status: "ready", data: state.data, reload: () => void load() };
}
