"use client";
import { useServiceStore } from "@/store/serviceStore";
import { usePathname } from "next/navigation";
import MainButton from "../commonComponents/MainButton";
import { usePreferenceStore } from "@/store/preferenceStore";
import { useRouter } from "next/navigation";
import { ROUTES, paymentRoute, serviceCriteriaRoute } from "@/config/routes";
import { useAccountAccess } from "../commonComponents/AccountAccessProvider";
import { useFreeSearchUsed } from "@/store/searchUsage";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { stepArrival } from "./stepArrival";
import SearchConfirmDialog from "./SearchConfirmDialog";
import Link from "next/link";
import { servicesWithoutBudget } from "@/services/others/budgetService";
import { serviceName, useT } from "@/i18n";

/**
 * `children` (e.g. a page's Reset button) sits just before Back.
 * `canContinue` lets a step stop Continue (e.g. its budget is missing); Back always works.
 */
export default function DirectionButtons({ children, canContinue }: { children?: ReactNode; canContinue?: () => boolean }) {
  const router = useRouter();
  const { access, checking } = useAccountAccess();
  const freeSearchUsed = useFreeSearchUsed(access, checking);
  const submitted = useRef(false);
  const [confirming, setConfirming] = useState(false);
  const [navigating, startNavigation] = useTransition();
  // Services the search would be rejected for (no budget), listed with links back to their steps.
  const [missingBudgets, setMissingBudgets] = useState<number[]>([]);
  // A free account's one search can't be undone, so it confirms the details first. Plus and admins search straight away.
  const confirmFirst = !checking && !!access.userId && access.role !== "admin" && !access.isPaid && !freeSearchUsed;
  const t = useT();
  const currentPath = usePathname();
  const serviceChoiceList = usePreferenceStore(
    (state) => state.weddingDetails.services,
  );
  const serviceNames = usePreferenceStore((state) => state.weddingDetails.serviceNames);
  const currentServicePlanPage = useServiceStore(
    (state) => state.currentActiveServicePage,
  );
  const currIndex = serviceChoiceList.findIndex((e) => e === currentServicePlanPage);
  const pathFor = (direction: string) => {
    const mainPage = ROUTES.weddingPlan;
    const matchPage = ROUTES.match;
    return direction === "back"
        ? currentPath === ROUTES.weddingPlan
          ? ROUTES.home
          : currIndex - 1 < 0
            ? mainPage
            : serviceCriteriaRoute(serviceChoiceList[currIndex - 1])
        : currIndex + 1 > serviceChoiceList.length - 1
          ? matchPage
          : serviceCriteriaRoute(serviceChoiceList[currIndex + 1]);
  };

  // Fetch the neighbouring steps ahead, so Continue and Back usually find them ready.
  const backPath = pathFor("back");
  const forwardPath = pathFor("next");
  useEffect(() => {
    for (const path of [backPath, forwardPath]) if (path !== ROUTES.match && path !== ROUTES.home) router.prefetch(path);
  }, [router, backPath, forwardPath]);

  const changePage = (direction: string, confirmed = false) => {
    if (direction === "next" && canContinue && !canContinue()) return;
    const nextPath = pathFor(direction);
    if (nextPath === ROUTES.match) {
      if (submitted.current) return;
      const missing = servicesWithoutBudget(serviceChoiceList, usePreferenceStore.getState().preferencesList);
      setMissingBudgets(missing);
      if (missing.length) return;
      if (confirmFirst && !confirmed) { setConfirming(true); return; }
      setConfirming(false);
      submitted.current = true;
      usePreferenceStore.getState().beginManualSearch();
    }
    // Going forward can wait on the next step (or the search) to load, so Continue shows it's working.
    stepArrival.focus = nextPath !== ROUTES.match && nextPath !== ROUTES.home;
    // Continue shows it's working while the next page loads.
    if (direction === "next") startNavigation(() => router.push(nextPath));
    else router.push(nextPath);
  };
  // The last step starts a search. A free account that has used its one search is offered Plus instead.
  const lastStep = currentPath !== ROUTES.weddingPlan
    && serviceChoiceList.findIndex((e) => e === currentServicePlanPage) >= serviceChoiceList.length - 1;
  return (
    <div className="flex flex-row flex-wrap items-center gap-4 justify-end">
      {lastStep && freeSearchUsed && <p className="text-sm text-foreground/70">{t.planner.usedFreeSearch}</p>}
      {children}
      <MainButton variant="secondary" onClick={() => changePage("back")}>{t.common.back}</MainButton>
      {lastStep && freeSearchUsed
        ? <MainButton href={paymentRoute(ROUTES.match)}>{t.planner.getPlusToSearch}</MainButton>
        : <MainButton pending={navigating} onClick={() => changePage("next")}>{t.common.continue}</MainButton>}
      {missingBudgets.length > 0 && <div role="alert" className="w-full text-left text-sm text-red-700 sm:text-right">
        <p>{t.planner.missingBudgets}</p>
        <ul className="mt-1 flex flex-wrap gap-x-4 sm:justify-end">
          {missingBudgets.map((id) => <li key={id}>
            <Link href={serviceCriteriaRoute(id)} className="underline underline-offset-2">{serviceName(t, id, serviceNames[id])}</Link>
          </li>)}
        </ul>
      </div>}
      <SearchConfirmDialog open={confirming} onClose={() => setConfirming(false)} onConfirm={() => changePage("next", true)} />
    </div>
  );
}
