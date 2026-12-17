"use client";
import { WEDDING_PLAN } from "@/config/weddingPlan";
import { usePreferenceStore } from "@/store/preferenceStore";
import CustomInput from "@/components/commonComponents/CustomInput";
import MainButton from "@/components/commonComponents/MainButton";
import { ServiceSelector } from "@/components/weddingDetailComponents/ServiceSelector";
import { needsGuestCount, validateWeddingDetails } from "@/services/others/fieldValidationService";
import { weddingDateMode, type WeddingDateMode } from "@/services/others/weddingDate";
import { SERVICE_ID } from "@/config/serviceCriteria";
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
import { stepArrival } from "./stepArrival";

/** Form fields in screen order, with the element to focus when that field has an error. */
const FIELD_ORDER: [keyof WeddingFormErrors, string][] = [
  ["services", "#serviceDetails button"],
  ["locations", "#wedding-locations button"],
  ["pax", "#wedding-guests"],
  ["date", "#wedding-month"],
];
const MAX_PAX_DIGITS = String(WEDDING_PLAN.maxPax).length;
const DATE_MODES: WeddingDateMode[] = ["none", "exact", "month"];
const MONTHS = Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, "0"));
const selectClass = "min-h-11 w-full rounded-lg border bg-white px-2 aria-invalid:border-red-500 border-(--positive-secondary)";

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
  const details = usePreferenceStore((state) => state.weddingDetails);
  const updateWeddingDetails = usePreferenceStore((state) => state.updateWeddingDetails);

  const clearError = (field: keyof WeddingFormErrors) => setErrors((prev) => {
    const next = { ...prev };
    delete next[field];
    return next;
  });

  // Wedding date: the radio follows the saved value until the user picks one (choosing "Exact date" saves nothing yet).
  const [chosenMode, setChosenMode] = useState<WeddingDateMode | null>(null);
  const dateMode = chosenMode ?? weddingDateMode(details.date);
  // Month and year picked so far; a half-chosen pair isn't saved, so it lives here.
  const savedMonth = weddingDateMode(details.date) === "none" ? "" : details.date!.slice(0, 7);
  const [picked, setPicked] = useState<{ month: string; year: string } | null>(null);
  const monthYear = picked ?? { year: savedMonth.slice(0, 4), month: savedMonth.slice(5, 7) };
  const [thisYear] = useState(() => new Date().getFullYear());
  const years = [...new Set([...Array.from({ length: 6 }, (_, index) => String(thisYear + index)), monthYear.year].filter(Boolean))].sort();
  const monthName = (month: string) => new Date(2000, Number(month) - 1, 1).toLocaleDateString(t.intl, { month: "long" });

  const chooseDateMode = (mode: WeddingDateMode) => {
    clearError("date");
    setChosenMode(mode);
    if (mode === "none") { setPicked({ month: "", year: "" }); updateWeddingDetails({ date: null }); }
    // Month to exact starts empty; exact to month keeps the month and year.
    if (mode === "exact" && dateMode !== "exact") { setPicked(monthYear); updateWeddingDetails({ date: null }); }
    if (mode === "month") updateWeddingDetails({ date: monthYear.month && monthYear.year ? `${monthYear.year}-${monthYear.month}` : null });
  };
  const pickMonthYear = (part: "month" | "year", value: string) => {
    clearError("date");
    const next = { ...monthYear, [part]: value };
    setPicked(next);
    updateWeddingDetails({ date: next.month && next.year ? `${next.year}-${next.month}` : null });
  };

  const showGuests = needsGuestCount(details.services);
  // Load the first step ahead, so Continue moves on at once (REQ-119).
  const firstStep = details.services[0];
  useEffect(() => { if (firstStep) router.prefetch(serviceCriteriaRoute(firstStep)); }, [router, firstStep]);

  const validateFields = (current: WeddingDetailType) => {
    const nextErrors: WeddingFormErrors = validateWeddingDetails(current, t.planner.errors);
    if (dateMode === "month" && !monthYear.month !== !monthYear.year) nextErrors.date = t.planner.errors.monthYear;
    setErrors(nextErrors);
    return nextErrors;
  };

  const toggleSelectLocation = (id: number) => {
    const newLocationlist = details.locations.includes(id)
      ? details.locations.filter((l) => l != id)
      : [...details.locations, id];
    updateWeddingDetails({ locations: newLocationlist });
  };

  function onSubmit() {
    const nextErrors = validateFields({ ...details });
    if (Object.keys(nextErrors).length === 0) {
      startNavigation(() => { stepArrival.focus = true; router.push(serviceCriteriaRoute(details.services[0])); });
      return;
    }
    // Take the user to the first problem; the field's error is read out with it (WCAG 3.3.1).
    const first = FIELD_ORDER.find(([field]) => nextErrors[field]);
    // A half-chosen date: focus whichever of month or year is still missing (REQ-107).
    const selector = first?.[0] === "date" && monthYear.month ? "#wedding-year" : first?.[1];
    if (selector) document.querySelector<HTMLElement>(selector)?.focus();
  }

  function onGoBack() {
    router.push(ROUTES.home);
  }

  return (
    <div className="mb-10 space-y-14">
      {/* While AI search is off, there's no choice to make: the planner opens straight onto the details form. */}
      {PLANS.aiSearchEnabled && <SearchModeSelector value={searchMode} onChange={setSearchMode} />}

      <p className="mb-4 font-light text-foreground/70">{t.planner.start}</p>
      <ServiceSelector
        servicesList={latestServices}
        errors={errors}
        onFieldChange={() => clearError("services")}
      />
      <div className="rounded-2xl border border-(--tertiary) bg-white p-5 sm:p-8">
        <p className="mb-4 libre-font xl:text-[20px]">
          {t.planner.detailsHeading}
        </p>
        <div className="flex flex-col gap-8">
          <div>
            <p id="wedding-locations-label">{t.planner.locations}</p>
            <p id="wedding-locations-hint" className="text-sm text-foreground/70">{t.planner.locationsHint}</p>
            <div id="wedding-locations" role="group" aria-labelledby="wedding-locations-label"
              aria-describedby={`wedding-locations-hint${errors.locations ? " wedding-locations-error" : ""}`} className="mt-2 flex flex-wrap gap-2 text-xs">
              {latestLocations.map((l) => (
                <MainButton variant="choice" size="small" type="button" key={l.id}
                  aria-pressed={details.locations.includes(l.id)}
                  onClick={() => { toggleSelectLocation(l.id); clearError("locations"); }}>
                  {l.locationName}
                </MainButton>
              ))}
            </div>
            {errors.locations && <p id="wedding-locations-error" className="text-red-600">{errors.locations}</p>}
          </div>

          {/* Only Catering and Venue need it. When hidden, the value is kept but not checked. */}
          {showGuests && <div className="w-full sm:max-w-xs">
            <label htmlFor="wedding-guests">{t.planner.guests}</label>
            <p id="wedding-guests-hint" className="text-sm text-foreground/70">
              {details.services.includes(SERVICE_ID.CATERING) ? t.planner.guestsHintCatering : t.planner.guestsHintVenue}
            </p>
            <CustomInput
              id="wedding-guests"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              error={Boolean(errors.pax)}
              aria-describedby={`wedding-guests-hint${errors.pax ? " wedding-guests-error" : ""}`}
              value={details.pax ? String(details.pax) : ""}
              className="min-h-11 w-full"
              onChange={(e) => {
                // Digits only, and one digit past the limit so "over 100,000" can still be typed and explained.
                const digits = e.target.value.replace(/\D/g, "").slice(0, MAX_PAX_DIGITS + 1);
                updateWeddingDetails({ pax: Number(digits) || 0 });
                clearError("pax");
              }}
            />
            {errors.pax && <p id="wedding-guests-error" className="text-red-600">{errors.pax}</p>}
          </div>}

          <fieldset className="min-w-0">
            <legend>{t.planner.weddingDate}</legend>
            <div className="mt-1 flex flex-col">
              {DATE_MODES.map((mode) => (
                <label key={mode} className="flex min-h-11 cursor-pointer items-center gap-3">
                  <input type="radio" name="wedding-date-mode" value={mode} checked={dateMode === mode}
                    onChange={() => chooseDateMode(mode)} className="size-5 accent-(--positive-tertiary)" />
                  {mode === "none" ? t.planner.dateNone : mode === "exact" ? t.planner.dateExact : t.planner.dateMonth}
                </label>
              ))}
            </div>
            {dateMode === "exact" && <div className="mt-2 w-full sm:max-w-xs">
              <label htmlFor="wedding-date">{t.planner.dateLabel}</label>
              <CustomInput id="wedding-date" type="date" className="min-h-11 w-full"
                value={weddingDateMode(details.date) === "exact" ? details.date! : ""}
                onChange={(e) => updateWeddingDetails({ date: e.target.value || null })} />
            </div>}
            {dateMode === "month" && <div className="mt-2 grid max-w-md grid-cols-2 gap-3">
              <div>
                <label htmlFor="wedding-month">{t.planner.month}</label>
                <select id="wedding-month" className={selectClass} value={monthYear.month} aria-invalid={Boolean(errors.date) && !monthYear.month}
                  aria-describedby={errors.date ? "wedding-date-error" : undefined} onChange={(e) => pickMonthYear("month", e.target.value)}>
                  <option value="">{t.planner.chooseMonth}</option>
                  {MONTHS.map((month) => <option key={month} value={month}>{monthName(month)}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="wedding-year">{t.planner.year}</label>
                <select id="wedding-year" className={selectClass} value={monthYear.year} aria-invalid={Boolean(errors.date) && !monthYear.year}
                  aria-describedby={errors.date ? "wedding-date-error" : undefined} onChange={(e) => pickMonthYear("year", e.target.value)}>
                  <option value="">{t.planner.chooseYear}</option>
                  {years.map((year) => <option key={year} value={year}>{year}</option>)}
                </select>
              </div>
            </div>}
            {errors.date && <p id="wedding-date-error" className="text-red-600">{errors.date}</p>}
          </fieldset>

          <div className="w-full">
            <label htmlFor="wedding-couple">{t.planner.coupleNames}</label>
            <CustomInput
              id="wedding-couple"
              value={details.coupleName}
              type="text"
              maxLength={WEDDING_PLAN.coupleNameMax}
              placeholder={t.planner.couplePlaceholder}
              className="min-h-11 w-full"
              onChange={(e) => updateWeddingDetails({ coupleName: e.target.value })}
            />
          </div>
        </div>
      </div>

      {PLANS.aiSearchEnabled && <div hidden={searchMode !== "ai"}>
        <AISearchPanel
          locations={latestLocations}
          services={latestServices}
          validateDetails={() => Object.keys(validateFields({ ...details })).length === 0}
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
