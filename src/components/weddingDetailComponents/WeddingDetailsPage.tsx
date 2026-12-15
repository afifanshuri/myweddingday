"use client";
import { WEDDING_PLAN } from "@/config/weddingPlan";
import { usePreferenceStore } from "@/store/preferenceStore";
import CustomInput from "@/components/commonComponents/CustomInput";
import MainButton from "@/components/commonComponents/MainButton";
import { ServiceSelector } from "@/components/weddingDetailComponents/ServiceSelector";
import { validateWeddingDetails } from "@/services/others/fieldValidationService";
import {
  LocationType,
  ServiceType,
  WeddingDetailType,
} from "@/types/dataTypes";
import { WeddingFormErrors } from "@/types/errorTypes";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { useServiceStore } from "@/store/serviceStore";
import SearchModeSelector, { type SearchMode } from "./SearchModeSelector";
import AISearchPanel from "./AISearchPanel";
import { ROUTES, serviceCriteriaRoute } from "@/config/routes";
import { PLANS } from "@/config/plans";
import { useT } from "@/i18n";

/** Form fields in screen order, with the element to focus when that field has an error. */
const FIELD_ORDER: [keyof WeddingFormErrors, string][] = [
  ["coupleName", "#wedding-couple"],
  ["date", "#wedding-date"],
  ["pax", "#wedding-guests"],
  ["locations", "#wedding-locations button"],
  ["services", "#serviceDetails button"],
];

export default function WeddingDetailsPage({
  latestLocations,
  latestServices,
}: {
  latestLocations: LocationType[];
  latestServices: ServiceType[];
}) {
  const router = useRouter();
  const [errors, setErrors] = useState<WeddingFormErrors>({});
  const [searchMode, setSearchMode] = useState<SearchMode>("manual");
  const [navigating, startNavigation] = useTransition();
  const t = useT();

  const addAllServices = useServiceStore((state) => state.addAllService);
  const syncServiceNames = usePreferenceStore((state) => state.syncServiceNames);
  useEffect(() => {
    addAllServices(latestServices);
    syncServiceNames(latestServices);
  }, [addAllServices, latestServices, syncServiceNames]);
  const weddingDetailsFromStore = usePreferenceStore(
    (state) => state.weddingDetails,
  );

  const updateWeddingDetails = usePreferenceStore(
    (state) => state.updateWeddingDetails,
  );

  const validateFields = (details: WeddingDetailType) => {
    const nextErrors: WeddingFormErrors = validateWeddingDetails(details, t.planner.errors);
    setErrors(nextErrors);
    return nextErrors;
  };

  const toggleSelectLocation = (id: number) => {
    const newLocationlist = weddingDetailsFromStore.locations.includes(id)
      ? weddingDetailsFromStore.locations.filter((l) => l != id)
      : [...weddingDetailsFromStore.locations, id];
    updateWeddingDetails({ locations: newLocationlist });
  };

  function onSubmit() {
    const nextErrors = validateFields({ ...weddingDetailsFromStore });
    if (Object.keys(nextErrors).length === 0) {
      startNavigation(() => router.push(serviceCriteriaRoute(weddingDetailsFromStore.services[0])));
      return;
    }
    // Take the user to the first problem; the field's error is read out with it (WCAG 3.3.1).
    const first = FIELD_ORDER.find(([field]) => nextErrors[field]);
    if (first) document.querySelector<HTMLElement>(first[1])?.focus();
  }

  function onGoBack() {
    router.push(ROUTES.home);
  }

  return (
    <div className="mb-10 space-y-14">
      {/* While AI search is off, there's no choice to make: the planner opens straight onto the details form. */}
      {PLANS.aiSearchEnabled && <SearchModeSelector value={searchMode} onChange={setSearchMode} />}

      <p className="mb-4 font-light text-foreground/70">{t.planner.start}</p>
      <div className="rounded-2xl border border-(--tertiary) bg-white p-5 sm:p-8">
        <p className="mb-4 libre-font xl:text-[20px]">
          {t.planner.detailsHeading}
        </p>
        <div className="flex flex-col gap-8">
          <div className="w-full">
            <label htmlFor="wedding-couple">{t.planner.coupleNames}</label>
            <CustomInput
              id="wedding-couple"
              error={Boolean(errors.coupleName)}
              aria-describedby={errors.coupleName ? "wedding-couple-error" : undefined}
              value={weddingDetailsFromStore.coupleName}
              type="text"
              maxLength={WEDDING_PLAN.coupleNameMax}
              placeholder={t.planner.couplePlaceholder}
              className="w-full"
              onChange={(e) => {
                updateWeddingDetails({ coupleName: e.target.value });
                setErrors((prev) => {
                  const next = { ...prev };
                  delete next.coupleName;
                  return next;
                });
              }}
            ></CustomInput>
            {errors.coupleName && <p id="wedding-couple-error" className="text-red-600">{errors.coupleName}</p>}
          </div>
          <div className="flex flex-row gap-4">
            <div className="w-full">
              <label htmlFor="wedding-date">{t.planner.weddingDate}</label>
              <CustomInput
                id="wedding-date"
                error={Boolean(errors.date)}
                aria-describedby={errors.date ? "wedding-date-error" : undefined}
                value={weddingDetailsFromStore.date ?? ""}
                type="date"
                className="w-full"
                onChange={(e) => {
                  updateWeddingDetails({ date: e.target.value || null });
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.date;
                    return next;
                  });
                }}
              ></CustomInput>
              {errors.date && <p id="wedding-date-error" className="text-red-600">{errors.date}</p>}
            </div>
            <div className="w-full">
              <label htmlFor="wedding-guests">{t.planner.guests}</label>
              <CustomInput
                id="wedding-guests"
                error={Boolean(errors.pax)}
                aria-describedby={errors.pax ? "wedding-guests-error" : undefined}
                value={weddingDetailsFromStore.pax ?? 0}
                type="number"
                className="w-full"
                onChange={(e) => {
                  updateWeddingDetails({ pax: Number(e.target.value) });
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.pax;
                    return next;
                  });
                }}
              ></CustomInput>
              {errors.pax && <p id="wedding-guests-error" className="text-red-600">{errors.pax}</p>}
            </div>
          </div>

          <div>
            <p id="wedding-locations-label">{t.planner.locations}</p>
            <div id="wedding-locations" role="group" aria-labelledby="wedding-locations-label"
              aria-describedby={errors.locations ? "wedding-locations-error" : undefined} className="flex flex-wrap gap-2 text-xs">
              {latestLocations.map((l) => {
                return (
                  <MainButton
                    variant="choice"
                    size="small"
                    type="button"
                    aria-pressed={weddingDetailsFromStore.locations.includes(
                      l.id,
                    )}
                    key={l.id}
                    onClick={() => {
                      toggleSelectLocation(l.id);
                      setErrors((prev) => {
                        const next = { ...prev };
                        delete next.locations;
                        return next;
                      });
                    }}
                  >
                    {l.locationName}
                  </MainButton>
                );
              })}
            </div>
            {errors.locations && <p id="wedding-locations-error" className="text-red-600">{errors.locations}</p>}
          </div>
        </div>
      </div>
      <ServiceSelector
        servicesList={latestServices}
        errors={errors}
        onFieldChange={() => {
          setErrors((prev) => {
            const next = { ...prev };
            delete next.services;
            return next;
          });
        }}
      />

      {PLANS.aiSearchEnabled && <div hidden={searchMode !== "ai"}>
        <AISearchPanel
          locations={latestLocations}
          services={latestServices}
          validateDetails={() =>
            Object.keys(validateFields({ ...weddingDetailsFromStore }))
              .length === 0
          }
        />
      </div>}
      <div className="flex justify-end gap-2">
        <MainButton variant="secondary" onClick={() => onGoBack()}>
          {t.common.back}
        </MainButton>
        {searchMode === "manual" && (
          <MainButton pending={navigating} onClick={onSubmit}>
            {PLANS.aiSearchEnabled ? t.planner.continueManual : t.common.continue}
          </MainButton>
        )}
      </div>
    </div>
  );
}
