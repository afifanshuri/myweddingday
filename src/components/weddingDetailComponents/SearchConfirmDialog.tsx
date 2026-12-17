"use client";
import CustomDialog from "../commonComponents/CustomDialog";
import { money } from "../commonComponents/BudgetMotion";
import { usePreferenceStore } from "@/store/preferenceStore";
import { useLocationNames } from "@/hooks/useLocationNames";
import { getBudgetSummary, isValidBudget } from "@/services/others/budgetService";
import { SERVICE_CRITERIA, SERVICE_ID, hasCriteriaValue, type CriteriaValue } from "@/config/serviceCriteria";
import { formatWeddingDate } from "@/services/others/weddingDate";
import { needsGuestCount } from "@/services/others/fieldValidationService";
import { criteriaLabel, optionLabel, serviceName, useT, type Messages } from "@/i18n";

function criteriaValueText(t: Messages, value: CriteriaValue): string {
  if (typeof value === "boolean") return value ? t.common.yes : t.common.no;
  if (typeof value === "number") return value.toLocaleString(t.intl);
  if (Array.isArray(value)) return value.map((option) => optionLabel(t, option)).join(", ");
  return optionLabel(t, String(value));
}

/** Shown to a free account before its one search runs, with what will be searched. */
export default function SearchConfirmDialog({ open, onClose, onConfirm }: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const t = useT();
  const c = t.planner.confirmSearch;
  const details = usePreferenceStore((state) => state.weddingDetails);
  const preferences = usePreferenceStore((state) => state.preferencesList);
  const locations = useLocationNames(details.locations);
  const { plannedSen } = getBudgetSummary(details.services, preferences, [], details.pax);
  const budgetOf = (id: number) => preferences.find((preference) => preference.serviceId === id)?.budget ?? 0;
  // Must-haves per service, read-only: "Label: value" for each criterion every result has to match.
  const mustHaves = details.services.flatMap((id) => {
    const preference = preferences.find((item) => item.serviceId === id);
    const items = (SERVICE_CRITERIA[id] ?? [])
      .filter((field) => preference?.requiredFields?.includes(field.key) && hasCriteriaValue(preference.criteria?.[field.key]))
      .map((field) => `${criteriaLabel(t, field)}: ${criteriaValueText(t, preference!.criteria![field.key])}`);
    return items.length ? [{ id, items }] : [];
  });
  // Set filters that aren't must-haves: they only move matching packages higher.
  const preferredCount = details.services.reduce((count, id) => {
    const preference = preferences.find((item) => item.serviceId === id);
    return count + (SERVICE_CRITERIA[id] ?? []).filter((field) =>
      !preference?.requiredFields?.includes(field.key) && hasCriteriaValue(preference?.criteria?.[field.key])).length;
  }, 0);

  return <CustomDialog open={open} onClose={onClose} onConfirm={onConfirm} title={c.title}
    cancelLabel={c.goBack} confirmLabel={c.continue}>
    <p className="text-sm leading-6 text-foreground/70">{c.text}</p>
    <dl className="mt-4 space-y-3 rounded-xl bg-(--secondary) p-4 text-sm">
      <div>
        <dt className="text-foreground/70">{c.date}</dt>
        <dd>{formatWeddingDate(details.date, t.intl) ?? t.planner.dateNone}</dd>
      </div>
      {needsGuestCount(details.services) && <div>
        <dt className="text-foreground/70">{t.planner.ai.guests}</dt>
        <dd className="tabular-nums">{details.pax ? details.pax.toLocaleString(t.intl) : c.notSet}</dd>
      </div>}
      <div>
        <dt className="text-foreground/70">{c.locations}</dt>
        {/* An empty list means the names couldn't load; the search itself sends the ids, so it still works. */}
        <dd className={`break-words ${locations?.length === 0 ? "text-foreground/70" : ""}`}>
          {!locations ? t.common.loading : locations.length ? locations.join(", ") : c.locationsFailed}
        </dd>
      </div>
      <div>
        <dt className="text-foreground/70">{c.services}</dt>
        <dd>
          <ul className="space-y-0.5">
            {details.services.map((id) => <li key={id} className="flex flex-wrap justify-between gap-x-3">
              <span>{serviceName(t, id, details.serviceNames[id])}</span>
              <span className="tabular-nums">{isValidBudget(budgetOf(id))
                ? `${money(budgetOf(id) * 100)}${id === SERVICE_ID.CATERING ? t.planner.budget.perGuestSuffix : ""}`
                : c.notSet}</span>
            </li>)}
          </ul>
        </dd>
      </div>
      <div>
        <dt className="text-foreground/70">{c.filters}</dt>
        <dd className="space-y-1">
          {mustHaves.length === 0 && preferredCount === 0 && <p>{c.filtersNone}</p>}
          {mustHaves.length > 0 && <>
          <p className="font-medium">{t.planner.mustHave}</p>
          <ul className="space-y-0.5">
            {mustHaves.map(({ id, items }) => <li key={id} className="break-words">
              <span className="font-medium">{serviceName(t, id, details.serviceNames[id])}:</span> {items.join("; ")}
            </li>)}
          </ul>
          </>}
          {preferredCount > 0 && <p>{c.preferred(preferredCount)}</p>}
        </dd>
      </div>
      {plannedSen !== null && <div className="flex flex-wrap justify-between gap-x-3 border-t border-(--tertiary) pt-3 font-medium">
        <dt>{c.totalBudget}</dt>
        <dd className="tabular-nums">{money(plannedSen)}</dd>
      </div>}
    </dl>
  </CustomDialog>;
}
