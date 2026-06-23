import type { Metadata } from "next";

/**
 * Canonical public origin. PLACEHOLDER — update to the production domain before
 * launch (drives metadataBase, canonical URLs, OpenGraph, sitemap, robots).
 */
export const SITE_URL = "https://www.sandoghche.com";
export const SITE_NAME = "صندوقچه";

/** Build per-route Metadata with Persian OpenGraph + a canonical URL. */
export function pageMetadata(opts: {
  title: string;
  description: string;
  path: string;
  /** When true, the title is used verbatim (no «| صندوقچه» template suffix). */
  titleAbsolute?: boolean;
}): Metadata {
  const url = opts.path === "/" ? SITE_URL : `${SITE_URL}${opts.path}`;
  return {
    title: opts.titleAbsolute ? { absolute: opts.title } : opts.title,
    description: opts.description,
    alternates: { canonical: opts.path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "fa_IR",
      url,
      title: opts.title,
      description: opts.description,
    },
    twitter: {
      card: "summary_large_image",
      title: opts.title,
      description: opts.description,
    },
  };
}
