"use client";
import { useLayoutEffect, useRef } from "react";
import { usePreferenceStore } from "@/store/preferenceStore";

// The last width shown, so the next step's bar (a new page) starts there and grows or shrinks to its own.
let lastPercent: number | null = null;
import { useT } from "@/i18n";

const ProgressBar = ({
  className = "",
  currentPath,
}: {
  className: string;
  currentPath: number;
}) => {
  const selectedServices = usePreferenceStore(
    (state) => state.weddingDetails.services,
  );
  const t = useT();
  const totalSelectedServices = selectedServices.length;
  const currentIndex = selectedServices.findIndex((i) => i === currentPath);
  const index = currentIndex >= 0 ? currentIndex + 1 : 0;
  const progressPercentage = (index / totalSelectedServices) * 100;
  const fill = useRef<HTMLDivElement>(null);
  // Before paint, and again whenever Next.js shows this kept page again: jump to the last width, then transition.
  useLayoutEffect(() => {
    const bar = fill.current;
    if (bar && lastPercent !== null && lastPercent !== progressPercentage) {
      bar.style.transition = "none";
      bar.style.width = `${lastPercent}%`;
      bar.getBoundingClientRect();
      bar.style.transition = "";
      bar.style.width = `${progressPercentage}%`;
    }
    lastPercent = progressPercentage;
  }, [progressPercentage]);

  return (
    <div className={className}>
      <div id="progressBarText">
        {t.planner.step(index, totalSelectedServices)}
      </div>
      <div
        id="progressBar"
        className="border border-(--positive-tertiary) rounded-lg w-full"
      >
        <div
          ref={fill}
          className="bg-(--positive-tertiary) h-1 transition-[width] duration-500 ease-out motion-reduce:transition-none"
          style={{ width: `${progressPercentage}%` }}
        ></div>
      </div>
    </div>
  );
};

export { ProgressBar };
