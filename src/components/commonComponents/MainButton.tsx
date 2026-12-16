"use client";

import Link, { useLinkStatus } from "next/link";
import type { ComponentProps } from "react";
import { useT } from "@/i18n";
import "@/css/main-button.css";

type ButtonAppearance = {
  variant?:
    | "primary"
    | "secondary"
    | "ghost"
    | "danger"
    | "danger-solid"
    | "link"
    | "choice"
    | "custom";
  size?: "regular" | "small" | "icon" | "none";
  /** Work started by this button is under way: shows a spinner, says "Loading…" to screen readers once and ignores
   * presses. It stays focusable (aria-disabled, not disabled), so keyboard focus doesn't drop to the page. */
  pending?: boolean;
  /** Links only: show the spinner while the next page loads. Off for menu links, where the page itself should open
   * at once and a spinner only reads as slow (REQ-90). */
  linkSpinner?: boolean;
};

type MainButtonProps = ButtonAppearance & (
  | (ComponentProps<"button"> & { href?: undefined })
  | (Omit<ComponentProps<typeof Link>, "href"> & { href: string })
);

const Spinner = () => <span aria-hidden="true" className="main-button__spinner" />;

/** Always rendered, so a screen reader announces the text when it appears (WCAG 4.1.3). */
function LoadingStatus({ pending }: { pending: boolean }) {
  const t = useT();
  return <span role="status" className="sr-only">{pending ? t.common.loading : ""}</span>;
}

/** A link's own navigation is pending (e.g. the next page is still loading): shown on the link itself. */
function LinkPending() {
  const { pending } = useLinkStatus();
  return pending ? <Spinner /> : null;
}

export default function MainButton(props: MainButtonProps) {
  const { variant = "primary", size = "regular", pending = false, linkSpinner = true, className = "", ...elementProps } = props;
  const classes = `main-button main-button--${variant} main-button--size-${size} ${className}`;

  if (elementProps.href !== undefined) {
    const { children, ...linkProps } = elementProps;
    return <Link {...linkProps} aria-busy={pending || undefined} className={classes}>
      {children}{pending ? <Spinner /> : linkSpinner && <LinkPending />}
    </Link>;
  }

  const { type = "button", children, onClick, ...buttonProps } = elementProps;
  return <>
    <button {...buttonProps} type={type} aria-disabled={pending || undefined} aria-busy={pending || undefined} className={classes}
      onClick={(event) => { if (pending) event.preventDefault(); else onClick?.(event); }}>
      {children}{pending && <Spinner />}
    </button>
    <LoadingStatus pending={pending} />
  </>;
}
