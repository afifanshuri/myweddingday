"use client";

import Link from "next/link";
import { useId, useSyncExternalStore } from "react";
import { FiAlertCircle, FiArrowRight, FiCalendar, FiCheck, FiCloudOff, FiEdit2, FiLock, FiPlus, FiSearch, FiUsers, FiX } from "react-icons/fi";
import { BsBookmark } from "react-icons/bs";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useBudget } from "@/hooks/useBudget";
import { useAccountAccess } from "./AccountAccessProvider";
import { AnimatedMoney, BudgetBar, money } from "./BudgetMotion";
import { serviceIcon } from "./serviceIcons";
import { openShortlistPanel } from "@/store/shortlistDetails";
import { usePreferenceStore } from "@/store/preferenceStore";
import { usePlanStatus } from "@/store/planSync";
import { useFreeSearchUsed } from "@/store/searchUsage";
import { ROUTES, paymentRoute } from "@/config/routes";
import { SEARCH } from "@/config/plans";
import { planHasContent } from "@/config/weddingPlan";
import { serviceName as displayServiceName, useT } from "@/i18n";
import MainButton from "./MainButton";
import { formatWeddingDate, weddingDateMode } from "@/services/others/weddingDate";

type Named = { id: number; name: string };
const DAY = 24 * 60 * 60 * 1000;

// The current minute, so time-based text updates without reading the clock during render (0 before hydration).
const subscribeMinute = (notify: () => void) => { const timer = setInterval(notify, 30000); return () => clearInterval(timer); };
const currentMinute = () => Math.floor(Date.now() / 60000) * 60000;
const startOfDay = (time: number) => { const date = new Date(time); date.setHours(0, 0, 0, 0); return date.getTime(); };

/** Whole days from today to the wedding; null before hydration. */
function daysUntil(date: string, now: number) {
  if (!now) return null;
  return Math.round((new Date(`${date}T00:00:00`).getTime() - startOfDay(now)) / DAY);
}

// A visible focus ring for the card's own links and buttons (MainButton has its own).
const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--positive-tertiary)";
// A 44 px round icon control (WCAG 2.5.8 asks 24; we keep 44 on phones).
const iconControl = `grid size-11 shrink-0 place-items-center rounded-full text-(--positive-tertiary) hover:bg-(--secondary) ${ring}`;

/** The signed-in user's saved plan: the wedding, the latest results, the budget and the chosen vendors. */
export default function DashboardPlan({ services }: { services: Named[] }) {
  const { access, checking } = useAccountAccess();
  // Any signed-in account has a budget (free accounts for the vendors their free search unlocked).
  const unlocked = !checking && !!access.userId;
  // A free account that has used its one search can't change its plan or search again without Plus.
  const freeSearchUsed = useFreeSearchUsed(access, checking);
  const details = usePreferenceStore((state) => state.weddingDetails);
  const search = usePreferenceStore((state) => state.manualSearch);
  const shortlist = usePreferenceStore((state) => state.shortlist);
  const hasPlan = usePreferenceStore((state) => planHasContent(state));
  const { failed } = usePlanStatus();
  const now = useSyncExternalStore(subscribeMinute, currentMinute, () => 0);
  const reduceMotion = useReducedMotion();
  const t = useT();
  const searchId = useId();
  const budgetId = useId();

  // Loading, totals and the "no longer available" count are shared with the results page's budget panel.
  const { selections, plannedSen, selectedSen, remainingSen, removedCount, dismissRemoved, unavailable } = useBudget();

  if (!hasPlan) {
    return <section className="rounded-2xl border border-(--tertiary) bg-white px-6 py-12 text-center">
      <h1 className="libre-font text-2xl text-(--positive-tertiary)">{t.dashboard.emptyTitle}</h1>
      <p className="mx-auto mt-2 max-w-[40ch] text-sm text-foreground/70">{t.dashboard.emptyText}</p>
      <MainButton href={ROUTES.weddingPlan} className="mt-6">{t.dashboard.start} <FiArrowRight aria-hidden="true" /></MainButton>
    </section>;
  }

  const serviceName = (id: number) => displayServiceName(t, id, services.find((service) => service.id === id)?.name ?? details.serviceNames[id]);
  const resultsUntil = search?.createdAt ? search.createdAt + SEARCH.lifetimeMs : null;
  const resultsReady = !!resultsUntil && now > 0 && resultsUntil > now;
  const chosen = selections.length;
  // Only an exact day has a countdown; a month-only date shows just "December 2027".
  const days = weddingDateMode(details.date) === "exact" ? daysUntil(details.date!, now) : null;
  const weddingDate = formatWeddingDate(details.date, t.intl);
  const daysLeft = days === null || days < 0 ? null : days === 0 ? t.dashboard.today : days === 1 ? t.dashboard.tomorrow : t.dashboard.daysLeft(days.toLocaleString(t.intl));
  const savedUntil = (time: number) => new Date(time).toLocaleString(t.intl, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

  const payment = paymentRoute(ROUTES.dashboard);

  // Your search (REQ-126 states A–E): one filled button each, at most one link to payment.
  const [searchTitle, searchAction] = resultsReady
    ? [t.dashboard.matchesReady, <MainButton key="view" href={ROUTES.match} className="flex-1 lg:flex-none">{t.dashboard.viewMatches} <FiArrowRight aria-hidden="true" /></MainButton>]
    : search
      ? [t.dashboard.expiredTitle, freeSearchUsed
        ? <MainButton key="plus" href={payment} className="flex-1 lg:flex-none"><FiLock aria-hidden="true" /> {t.dashboard.getPlusSearchAgain}</MainButton>
        : <MainButton key="again" href={ROUTES.weddingPlan} className="flex-1 lg:flex-none">{t.dashboard.searchAgain} <FiArrowRight aria-hidden="true" /></MainButton>]
      : [t.dashboard.noSearchTitle, <MainButton key="find" href={ROUTES.weddingPlan} className="flex-1 lg:flex-none">{t.dashboard.findVendors} <FiArrowRight aria-hidden="true" /></MainButton>];
  const lockedReady = resultsReady && freeSearchUsed;

  return <div className="space-y-5">
    <header className="flex flex-wrap items-end justify-between gap-4 pb-2">
      <div className="min-w-0">
        <h1 className="libre-font truncate text-2xl text-(--positive-tertiary) sm:text-3xl">{details.coupleName.trim() || t.dashboard.yourWedding}</h1>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-foreground/70">
          <FiCalendar aria-hidden="true" className="size-4" />
          {weddingDate
            ? <>{weddingDate}
              {daysLeft && <span className="rounded-full bg-(--secondary) px-2 py-0.5 text-xs font-medium text-(--positive-tertiary)">{daysLeft}</span>}</>
            : t.dashboard.dateNotSet}
        </p>
      </div>
      {/* Saving happens quietly; only a failed save is worth showing. */}
      <span role="status" className="text-xs text-red-700">
        {failed && <span className="inline-flex items-center gap-1.5"><FiCloudOff aria-hidden="true" className="size-4" /> {t.dashboard.notSaved}</span>}
      </span>
    </header>

    {/* One card: the search on top, then the budget and vendors (REQ-126). Headings are for screen readers only. */}
    <div className="min-w-0 rounded-2xl border border-(--tertiary) bg-white p-5">
      <section aria-labelledby={searchId} className="flex flex-wrap items-center gap-3 lg:flex-nowrap">
        <h2 id={searchId} className="sr-only">{t.dashboard.yourSearch}</h2>
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-(--secondary) text-(--positive-tertiary)"><FiSearch className="size-4" /></span>
        <div className="min-w-0 flex-1">
          <p className="libre-font text-lg text-(--positive-tertiary)">{searchTitle}</p>
          {resultsReady && <p className="text-xs text-foreground/70">{t.dashboard.until(savedUntil(resultsUntil!))}</p>}
        </div>
        <div className={`flex w-full gap-2 lg:w-auto ${lockedReady ? "flex-col gap-0.5" : ""}`}>
          {searchAction}
          {resultsReady && (freeSearchUsed
            // Why editing is locked is visible text: phones never show tooltips.
            ? <Link href={payment} className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl text-sm text-foreground/70 hover:text-(--positive-tertiary) ${ring}`}>
              <FiLock aria-hidden="true" className="size-3.5" />{t.dashboard.getPlusSeeAll}</Link>
            : <Link href={ROUTES.weddingPlan} aria-label={t.dashboard.editPreferences} title={t.dashboard.editPreferences}
              className={`${iconControl} rounded-[0.875rem] border border-(--tertiary)`}><FiEdit2 aria-hidden="true" /></Link>)}
        </div>
      </section>

      <section aria-labelledby={budgetId} className="mt-4 border-t border-(--tertiary) pt-4">
        <h2 id={budgetId} tabIndex={-1} className="sr-only">{t.dashboard.budgetAndVendors}</h2>
        {removedCount > 0 && <p role="status" className="mb-3 flex items-center gap-2 rounded-xl bg-(--secondary) pl-3 text-xs">
          <FiAlertCircle aria-hidden="true" className="size-4 shrink-0" />
          <span className="flex-1">{t.dashboard.removed(removedCount)}</span>
          <button type="button" aria-label={t.common.dismiss} onClick={() => {
            dismissRemoved();
            // The note (and its button) goes away: keep keyboard focus in this section, not on the page body.
            document.getElementById(budgetId)?.focus();
          }} className={iconControl}><FiX aria-hidden="true" /></button>
        </p>}
        {details.services.length === 0
          ? <Link href={ROUTES.weddingPlan} className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl text-sm font-medium text-(--positive-tertiary) ${ring}`}>
            <FiPlus aria-hidden="true" />{t.dashboard.chooseServices}</Link>
          : <>
            {plannedSen === null
              ? <p className="text-xs text-foreground/70">{t.dashboard.noBudget}</p>
              : unlocked && selectedSen !== null ? <>
                <p className="flex flex-wrap items-baseline gap-x-1.5">
                  <span className="libre-font text-2xl text-(--positive-tertiary)"><AnimatedMoney sen={selectedSen} /></span>
                  <span className="text-xs text-foreground/70">/ {money(plannedSen)}</span>
                </p>
                <BudgetBar plannedSen={plannedSen} selectedSen={selectedSen} className="mt-2.5" />
                <p className="mt-2 flex justify-between gap-3 text-xs font-medium text-foreground/70">
                  <span><span aria-hidden="true" className="inline-flex items-center gap-1"><FiCheck className="size-3.5" />{chosen}/{details.services.length}</span>
                    <span className="sr-only">{t.dashboard.chosenOf(chosen, details.services.length)}</span></span>
                  {remainingSen !== null && (remainingSen < 0
                    ? <span className="inline-flex items-center gap-1 text-red-700"><FiAlertCircle aria-hidden="true" className="size-3.5" /><AnimatedMoney sen={-remainingSen} /> {t.dashboard.over}</span>
                    : <span><AnimatedMoney sen={remainingSen} /> {t.dashboard.left}</span>)}
                </p>
              </> : <>
                <p className="libre-font text-2xl text-(--positive-tertiary)">{money(plannedSen)}</p>
                {/* Alone, the amount reads like money already spent; it's the plan. */}
                <p className="text-xs text-foreground/70">{t.dashboard.planned}</p>
              </>}
            <ul className="mt-2 border-t border-(--secondary) pt-1 lg:grid lg:grid-cols-2 lg:gap-x-10">
              {details.services.map((id) => {
                const pkg = selections.find((item) => item.serviceId === id);
                const off = pkg ? undefined : unavailable.find((item) => item.serviceId === id);
                const listed = shortlist.filter((entry) => entry.serviceId === id).length;
                const name = serviceName(id);
                const Icon = serviceIcon(id);
                const row = <>
                  <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-full ${pkg ? "bg-(--positive-tertiary) text-(--positive)" : "bg-(--secondary) text-foreground/40"}`}>
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-sm font-medium ${pkg ? "text-(--positive-tertiary)" : "text-foreground/70"}`}>{name}</span>
                    {/* relative: the sr-only package name is absolutely positioned; without it, it escapes the truncation and widens the page (REQ-127). */}
                    <AnimatePresence mode="popLayout" initial={false}>
                      {(pkg || off) && <motion.span key={pkg?.packageId ?? `off-${off!.packageId}`} className="relative block truncate text-xs text-foreground/70"
                        initial={reduceMotion ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                        exit={reduceMotion ? undefined : { opacity: 0, y: -4 }} transition={{ duration: 0.2 }}>
                        {pkg ? <>{pkg.vendorName}<span className="sr-only">, {pkg.packageName}</span></>
                          : <><span className="inline-flex items-center gap-1 font-semibold text-amber-800"><FiAlertCircle aria-hidden="true" className="size-3" />{t.dashboard.unavailable}</span>{off!.vendorName ? ` · ${off!.vendorName}` : ""}</>}
                      </motion.span>}
                    </AnimatePresence>
                  </span>
                </>;
                return <li key={id} className="flex min-h-14 min-w-0 items-center gap-3">
                  {pkg && resultsReady
                    ? <Link href={`${ROUTES.match}?vendor=${pkg.vendorId}`} className={`flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-xl hover:opacity-80 ${ring}`}>{row}</Link>
                    : <span className="flex min-w-0 flex-1 items-center gap-3">{row}</span>}
                  {pkg ? (pkg.costSen === null
                    // Priced per guest with no guest count yet: say so, with the way to fix it (phones never show tooltips).
                    ? <Link href={ROUTES.weddingPlan} className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl text-xs font-medium text-(--positive-tertiary) ${ring}`}>
                      <FiUsers aria-hidden="true" />{t.dashboard.addGuests}</Link>
                    : <span className="shrink-0 whitespace-nowrap text-sm font-medium text-(--positive-tertiary)">{money(pkg.costSen)}</span>)
                    : listed ? <button type="button" onClick={openShortlistPanel} aria-label={t.dashboard.shortlisted(name, listed)} title={t.dashboard.openShortlist}
                      className={`inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-(--secondary) px-3 text-sm font-semibold text-(--positive-tertiary) hover:bg-(--tertiary) ${ring}`}>
                      <BsBookmark aria-hidden="true" className="size-3" />{listed}</button>
                      : unlocked && resultsReady ? <Link href={ROUTES.match} aria-label={t.dashboard.chooseService(name)} title={t.dashboard.chooseService(name)} className={iconControl}>
                        <FiPlus aria-hidden="true" /></Link> : null}
                </li>;
              })}
            </ul>
          </>}
      </section>
    </div>
  </div>;
}
