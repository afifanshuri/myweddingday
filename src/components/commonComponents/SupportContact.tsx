"use client";
import { useT } from "@/i18n";
import { SUPPORT_EMAIL } from "@/config/site";

/**
 * "Need help? Email us: <address>" (TASK-59, spec on REQ-103). `inline` puts it inside a page's own content; such a page then
 * hides the site footer (data-no-footer, see globals.css), so the contact shows once.
 */
export function SupportContact({ topic, inline = false }: { topic?: "payment"; inline?: boolean }) {
  const t = useT();
  return <p data-no-footer={inline || undefined} className="flex flex-wrap justify-center gap-x-1 text-sm text-foreground/80">
    <span>{topic === "payment" ? t.common.supportPayment : t.common.support}</span>
    <a href={`mailto:${SUPPORT_EMAIL}`} className="inline-block min-h-6 break-all text-(--positive-tertiary) underline underline-offset-4">{SUPPORT_EMAIL}</a>
  </p>;
}

/** The site footer: the contact and the name. Pages marked data-no-footer (admin, pages with an inline line) hide it in CSS,
 *  which, unlike reading the path, needs no request data and so keeps pages prerenderable. */
export function SiteFooter() {
  return <footer className="site-footer flex flex-col items-center gap-2 border-t border-(--tertiary) bg-background px-4 py-6 text-center">
    <SupportContact />
    <p className="libre-font text-sm text-(--positive-tertiary)">myweddingday.</p>
  </footer>;
}
