import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  try {
    const settings = await getSettings();
    if (!settings.allowIndexing) return { rules: [{ userAgent: "*", disallow: "/" }] };
    return {
      rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/documents"] }],
      sitemap: `${siteUrl()}/sitemap.xml`,
    };
  } catch {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
}
