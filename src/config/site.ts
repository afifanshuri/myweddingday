// Public settings that differ per environment. Set them in the environment, never in code (TASK-183).

/** The site's public address, for link previews, the sitemap and robots.txt. Local development falls back to localhost. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

/** Where couples and vendors can reach us. Until it's set, an obviously fake address shows, so nothing real is guessed. */
export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@example.com";
