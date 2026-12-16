import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/site";

// Only the public pages are worth indexing; signed-in, admin and token pages are private or useless in search.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/settings", "/payment", "/weddingplan", "/match", "/admin", "/vendor-submit", "/api", "/auth"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
