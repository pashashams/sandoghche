import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // P3 is mock-only. The Frappe base URL is server-only and MUST NOT be inlined
  // into the client bundle (see docs/architecture/006-api-boundary-bff.md §8).
  // We deliberately expose no `NEXT_PUBLIC_FRAPPE_*` variables.
  poweredByHeader: false,
};

export default nextConfig;
