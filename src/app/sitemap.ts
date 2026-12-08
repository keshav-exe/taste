import type { MetadataRoute } from "next";
import { PRESETS } from "@/lib/studio/config";
import { SITE_URL } from "@/lib/site";

// The home page, and each preset in the studio.
export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number) => ({ url: `${SITE_URL}${path}`, changeFrequency: "weekly" as const, priority });
  return [page("", 1), ...Object.keys(PRESETS).map((p) => page(`/studio/${p}`, 0.9))];
}
