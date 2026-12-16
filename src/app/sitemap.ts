import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/site";
import { ROUTES } from "@/config/routes";

// Only public pages; everything else needs an account (see robots.ts).
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}${ROUTES.login}`, changeFrequency: "yearly", priority: 0.5 },
  ];
}
