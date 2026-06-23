import type { MetadataRoute } from "next";
import { PUBLIC_PATHS } from "@/lib/marketing/routes";
import { SITE_URL } from "@/lib/marketing/seo";

/** Public marketing sitemap (the authenticated /app/* surfaces are excluded). */
export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.map((path) => ({
    url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
