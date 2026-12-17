import { SERVICE_ID } from "@/config/serviceCriteria";
import { WEDDING_PLAN } from "@/config/weddingPlan";
import { WeddingDetailType } from "@/types/dataTypes";
import { WeddingFormErrors } from "@/types/errorTypes";

type ErrorMessages = Record<"pax" | "locations" | "services", string> & { paxRange?: string };

/** Catering needs the guest count to turn its per-guest budget into a total; Venue asks for it as a rough size. */
const needsGuestCount = (services: number[]) => services.includes(SERVICE_ID.CATERING) || services.includes(SERVICE_ID.VENUE);

/**
 * Returns the errors for the wedding details form; an empty object means the form is valid. Couple name and date
 * are optional: many couples don't know them yet, and the search never uses them.
 */
const validateWeddingDetails = (weddingDetails: WeddingDetailType, messages: ErrorMessages): WeddingFormErrors => {
  const errors: WeddingFormErrors = {};
  if (needsGuestCount(weddingDetails.services)) {
    if (!(weddingDetails.pax >= 1)) errors.pax = messages.pax;
    else if (weddingDetails.pax > WEDDING_PLAN.maxPax) errors.pax = messages.paxRange ?? messages.pax;
  }
  if (weddingDetails.locations.length === 0) errors.locations = messages.locations;
  if (weddingDetails.services.length === 0) errors.services = messages.services;
  return errors;
};

export { validateWeddingDetails, needsGuestCount };
