"use client";
import { useServiceStore } from "@/store/serviceStore";
import { usePreferenceStore } from "@/store/preferenceStore";
import { useEffect, useState } from "react";
import { VscDebugRestart } from "react-icons/vsc";
import { FiChevronDown, FiChevronLeft } from "react-icons/fi";
import Link from "next/link";
import { flushSync } from "react-dom";
import { ROUTES } from "@/config/routes";
import { stepArrival } from "./stepArrival";
import MainButton from "@/components/commonComponents/MainButton";
import { ProgressBar } from "@/components/commonComponents/ProgressBar";
import AIBudgetInput from "@/components/weddingDetailComponents/BudgetSliderInput";
import ServiceTitleSection from "@/components/weddingDetailComponents/ServiceTitleSection";
import DirectionButtons from "@/components/weddingDetailComponents/DirectionButtons";
import FieldRenderer from "@/components/commonComponents/FieldRenderer";
import { serviceName, useT } from "@/i18n";
import { isValidBudget } from "@/services/others/budgetService";
import { useSelectedServices } from "@/hooks/useSelectedServices";
import {
  clearHiddenCriteria,
  hasCriteriaValue,
  isCriteriaVisible,
  SERVICE_CRITERIA,
} from "@/config/serviceCriteria";

// The service comes from the server page as a prop, not useParams(): Next.js keeps visited pages mounted
// (hidden) after navigating away, and useParams() would then return the new URL's params (no serviceId).
export default function ServicePage({ serviceId: currentServiceId }: { serviceId: number }) {
  const changeCurrentActivePage = useServiceStore(
    (state) => state.changeCurrentActiveServicePage,
  );

  const preferencesList = usePreferenceStore((state) => state.preferencesList);
  const t = useT();
  const services = useSelectedServices();
  const currentService = services.find((service) => service.id === currentServiceId)
    ?? { id: currentServiceId, serviceName: t.serviceFallback(currentServiceId) };
  const requiredFields =
    preferencesList.find((p) => p.serviceId === currentServiceId)
      ?.requiredFields ?? [];
  const updateRequiredFields = usePreferenceStore(
    (state) => state.updateRequiredFields,
  );
  const criteria =
    preferencesList.find((p) => p.serviceId === currentServiceId)?.criteria ??
    {};

  const updatePreferenceDetails = usePreferenceStore(
    (state) => state.updatePreferenceDetails,
  );
  const fields = SERVICE_CRITERIA[currentServiceId] ?? [];
  const visibleFields = fields.filter((field) =>
    isCriteriaVisible(field, criteria, fields, "user"),
  );
  const criteriaGroups = [
    {
      id: "basic",
      title: t.planner.mainFilters,
      fields: visibleFields.filter((field) => field.group === "basic"),
    },
    {
      id: "optional",
      title: t.planner.moreFilters,
      fields: visibleFields.filter((field) => field.group !== "basic"),
    },
  ];

  // A question counts once it has an answer ("No" included); hidden follow-ups don't count.
  const setCount = visibleFields.filter((field) => hasCriteriaValue(criteria[field.key])).length;
  const mustHaveCount = visibleFields.filter((field) => requiredFields.includes(field.key) && hasCriteriaValue(criteria[field.key])).length;
  const filterState = setCount === 0 ? t.planner.filtersNone
    : mustHaveCount === 0 ? t.planner.filtersSet(setCount) : t.planner.filtersSetMustHave(setCount, mustHaveCount);

  useEffect(() => {
    changeCurrentActivePage(currentServiceId);
  }, [currentServiceId, changeCurrentActivePage]);
  const [confirmingReset, setConfirmingReset] = useState(false);
  // Remounts the budget input after a reset, so its slider range starts afresh too.
  const [resets, setResets] = useState(0);
  const budget = preferencesList.find((preference) => preference.serviceId === currentServiceId)?.budget ?? 0;
  // Shown under the budget once Continue is pressed without one, and cleared as soon as a valid budget is entered.
  const [budgetMissing, setBudgetMissing] = useState(false);
  const checkBudget = () => {
    if (isValidBudget(budget)) return true;
    setBudgetMissing(true);
    document.getElementById(`ai-budget-${currentServiceId}`)?.focus();
    return false;
  };

  const resetId = `reset-service-${currentServiceId}`;
  // Focus follows the confirmation: Cancel goes back to Reset, Clear to the (remounted) budget field.
  const closeReset = (cleared: boolean) => {
    flushSync(() => {
      if (cleared) {
        updatePreferenceDetails(currentServiceId, { budget: 0, description: "", criteria: {}, requiredFields: [] });
        setResets((count) => count + 1);
      }
      setConfirmingReset(false);
    });
    document.getElementById(cleared ? `ai-budget-${currentServiceId}` : resetId)?.focus();
  };

  // Arriving by Continue/Back: the step's heading takes focus, so keyboard users start at the top and screen readers
  // hear which step it is. Runs again when Next.js shows this kept page again.
  useEffect(() => {
    if (!stepArrival.focus) return;
    stepArrival.focus = false;
    document.getElementById("planner-step-heading")?.focus();
  }, []);

  return (
    <div>
      {/* Back to the details page to add or remove services; every service's budget and filters are kept. */}
      <Link href={ROUTES.weddingPlan} className="mb-4 inline-flex min-h-11 min-w-11 items-center gap-1 text-sm underline underline-offset-4">
        <FiChevronLeft aria-hidden="true" className="size-4" />{t.planner.changeServices}
      </Link>
      <ProgressBar className="mb-10" currentPath={currentServiceId} />
      <div className="flex flex-row gap-4">
        <ServiceTitleSection
          className="mb-10 libre-font"
          currentServiceId={currentServiceId}
          serviceName={currentService.serviceName}
        />
      </div>

      {/* Reset sits above the budget card, at its top right; its confirmation takes the same place, full width. */}
      {confirmingReset ? <div className="mb-3 flex flex-wrap items-center justify-end gap-3 rounded-lg border border-(--tertiary) bg-white p-3 text-sm">
        <p role="alert" className="w-full">{t.planner.resetConfirm(currentService.serviceName)}</p>
        <MainButton variant="secondary" autoFocus onClick={() => closeReset(false)}>{t.common.cancel}</MainButton>
        <MainButton variant="danger-solid" onClick={() => closeReset(true)}>{t.planner.clearService(currentService.serviceName)}</MainButton>
      </div> : <div className="mb-1 flex justify-end">
        <MainButton id={resetId} variant="danger" aria-label={t.planner.resetService} onClick={() => setConfirmingReset(true)}>
          <VscDebugRestart aria-hidden="true" />{t.planner.reset}
        </MainButton>
      </div>}
      <AIBudgetInput
        key={`${currentServiceId}:${resets}`}
        className="mb-10"
        service={currentService}
        budget={budget}
        error={budgetMissing && !isValidBudget(budget)
          ? t.planner.addBudget(serviceName(t, currentServiceId, currentService.serviceName)) : undefined}
        onChange={(budget) =>
          updatePreferenceDetails(currentServiceId, { budget })
        }
      />

      <div className="flex flex-col gap-6">
        <p className="text-sm">{t.planner.budgetEnough}</p>
        {/* Filters are optional, so they start closed on every step (and after a reset); the row always says what's set. */}
        {fields.length > 0 && <details key={`${currentServiceId}:${resets}`} className="group rounded-lg border border-(--tertiary) bg-white shadow-sm">
          <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 sm:px-6 [&::-webkit-details-marker]:hidden">
            <span className="font-semibold">{t.planner.advancedFilters}</span>
            <span className="text-sm text-foreground/70">{filterState}</span>
            <FiChevronDown aria-hidden="true" className="ml-auto size-5 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
          </summary>
          <div className="flex flex-col gap-6 border-t border-(--tertiary) p-4 sm:p-6">
        <p className="text-sm">{t.planner.filtersHint}</p>
        {criteriaGroups
          .filter((group) => group.fields.length > 0)
          .map((group) => (
            <section
              key={group.id}
              aria-labelledby={`${group.id}-criteria-heading`}
            >
              <h2
                id={`${group.id}-criteria-heading`}
                className="font-semibold mb-6"
              >
                {group.title}
              </h2>
              <div className="flex flex-col gap-6">
                {group.fields.map((field) => (
                  <FieldRenderer
                    key={field.key}
                    field={field}
                    value={criteria[field.key]}
                    required={requiredFields.includes(field.key)}
                    onRequiredChange={(key, checked) =>
                      updateRequiredFields(
                        currentServiceId,
                        checked
                          ? [...requiredFields, key]
                          : requiredFields.filter((item) => item !== key),
                      )
                    }
                    onChange={(key, value) =>
                      updatePreferenceDetails(currentServiceId, {
                        criteria: clearHiddenCriteria(fields, {
                          ...criteria,
                          [key]: value,
                        }),
                      })
                    }
                  />
                ))}
              </div>
            </section>
          ))}
          </div>
        </details>}
        <div className="border-t border-(--tertiary) pt-6">
          <DirectionButtons canContinue={checkBudget} />
        </div>
      </div>
    </div>
  );
}
