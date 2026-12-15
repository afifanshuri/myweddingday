"use client";
import { useT } from "@/i18n";

/** First thing Tab reaches on every page: jumps past the navigation to the page's <main> (WCAG 2.4.1). */
export default function SkipLink() {
  const t = useT();
  return <a href="#main"
    className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-100 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-semibold focus:text-(--positive-tertiary) focus:shadow-lg focus:outline-2 focus:outline-(--positive-tertiary)"
    onClick={(event) => {
      // Pages place <main> in different components, so find it rather than rely on one id.
      const main = document.querySelector("main");
      if (!main) return;
      event.preventDefault();
      if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
      main.focus();
      main.scrollIntoView();
    }}>{t.common.skipToContent}</a>;
}
