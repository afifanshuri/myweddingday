"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useT } from "@/i18n";

/** One knot loop in ms; matches the knot-trace animation in globals.css. */
const LOOP_MS = 2600;
/** A loader that appears this soon after another one ends counts as the same wait. */
const CHAIN_GAP_MS = 400;
// The wait in progress: route loading, then the access check, then the plan, etc. Client only.
let chain: { label: string; endedAt: number | null } | null = null;
const continuesChain = () => typeof window !== "undefined" && !!chain
  && (chain.endedAt === null || performance.now() - chain.endedAt < CHAIN_GAP_MS);

/**
 * Pages often pass through several loaders in a row (TASK-103). Each one keeps the first loader's message and the knot
 * keeps its place in the loop (the animation runs on one shared clock), so the chain reads as one wait instead of
 * several restarts.
 */
function useChainedLoader(label: string) {
  const root = useRef<HTMLDivElement>(null);
  // Chosen once, when this loader appears. On the first page load there's no chain yet, so this matches the server's HTML.
  const [shownLabel] = useState(() => continuesChain() ? chain!.label : label);
  useLayoutEffect(() => {
    root.current?.style.setProperty("--knot-phase", `${-(performance.now() % LOOP_MS)}ms`);
    if (!continuesChain()) chain = { label: shownLabel, endedAt: null };
    chain!.endedAt = null;
    return () => { if (chain) chain.endedAt = performance.now(); };
  }, [shownLabel]);
  return { root, shownLabel };
}

type LoadingScreenProps = {
  label?: string;
  /** Cover the page with the background colour. Turn off to keep the page visible behind the spinner, e.g. while a list reloads under its search form. */
  backdrop?: boolean;
};

/** One loop of the knot logo, as a rounded band rotated onto a diagonal. `pathLength` lets the trace animation work in percentages. */
function KnotLoop({ angle, color, className }: { angle: number; color: string; className: string }) {
  return (
    <rect pathLength={100} x={-45} y={-15} width={90} height={30} rx={15}
      stroke={color} transform={`translate(50 50) rotate(${angle})`} className={className} />
  );
}

/** The knot logo drawing itself in and unwinding again (keyframes in globals.css). */
function KnotLoader() {
  return (
    <svg viewBox="0 0 100 100" fill="none" strokeWidth={14} aria-hidden="true" className="size-16">
      <defs>
        {/* Where the rose loop crosses over the plum one, so the loops weave like the logo. */}
        <clipPath id="knot-loader-weave">
          <circle cx={28.8} cy={50} r={11} />
          <circle cx={71.2} cy={50} r={11} />
        </clipPath>
      </defs>
      <KnotLoop angle={-45} color="var(--positive-secondary)" className="knot-trace knot-trace-delayed" />
      <KnotLoop angle={45} color="var(--positive-tertiary)" className="knot-trace" />
      {/* Clip on an unrotated group: on the rect itself the clip would rotate with the loop. */}
      <g clipPath="url(#knot-loader-weave)">
        <KnotLoop angle={-45} color="var(--positive-secondary)" className="knot-trace knot-trace-delayed" />
      </g>
    </svg>
  );
}

/** Animated logo and message centred in the middle of the screen. Used for every loading state. */
export default function LoadingScreen({ label = "Loading…", backdrop = true }: LoadingScreenProps) {
  const t = useT();
  const { root, shownLabel } = useChainedLoader(label);
  const shown = t.loadingLabels[shownLabel] ?? shownLabel;
  return (
    <div ref={root} role="status" aria-live="polite"
      className={`fixed inset-0 z-50 grid place-items-center p-6 ${backdrop ? "bg-background" : "pointer-events-none"}`}>
      <div className="flex flex-col items-center gap-4 text-center text-sm text-(--positive-tertiary)">
        <KnotLoader />
        <p>{shown}</p>
      </div>
    </div>
  );
}
