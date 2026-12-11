import type { MetadataRoute } from "next";
import { SITE_URL, site } from "@/lib/site";
import { conceptPages } from "@/lib/site/attract";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", ...conceptPages(site).map((p) => `/${p.page}`), "/privacy"];
  return paths.map((p) => ({ url: `${SITE_URL}${p}/`, changeFrequency: "monthly", priority: p ? 0.7 : 1 }));
}
