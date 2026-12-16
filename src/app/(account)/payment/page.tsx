import { SupportContact } from "@/components/commonComponents/SupportContact";
import MainButton from "@/components/commonComponents/MainButton";
import { Suspense } from "react";
import { requirePageAccess } from "@/services/others/pageAccessService";
import { ROUTES, canAccessRoute, getDefaultRoute, getSafeReturnPath } from "@/config/routes";
import { PLANS } from "@/config/plans";
import LoadingScreen from "@/components/commonComponents/LoadingScreen";
import type { Metadata } from "next";
import en from "@/i18n/messages/en";

export const metadata: Metadata = { title: en.titles.getPlus };


// Signed-in only, so there is no signed-out shell to validate as an instant navigation (see the account layout).
export const instant = false;

type Props = { searchParams: Promise<{ returnTo?: string | string[] }> };
async function PaymentContent({ searchParams }: Props) {
  const { returnTo } = await searchParams;
  const destination = typeof returnTo === "string"
    ? getSafeReturnPath(`${ROUTES.payment}?returnTo=${encodeURIComponent(returnTo)}`) ?? ROUTES.payment : ROUTES.payment;
  const access = await requirePageAccess("signedIn");
  const safeReturnTo = new URL(destination, "https://routing.invalid").searchParams.get("returnTo");
  const back = safeReturnTo && canAccessRoute(access, safeReturnTo) ? safeReturnTo : getDefaultRoute(access);
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-16">
      <section
        aria-labelledby="payment-heading"
        className="w-full max-w-lg rounded-3xl border border-(--tertiary) bg-white/80 p-8 text-center shadow-sm sm:p-12"
      >
        <h1 id="payment-heading" className="libre-font text-3xl sm:text-4xl">
          Payment
        </h1>
        <div className="mt-8 rounded-2xl bg-(--secondary) p-6">
          <h2 className="libre-font text-xl text-(--positive-tertiary)">
            Plus plan
          </h2>
          <p className="mt-3 text-3xl font-semibold">
            RM{PLANS.plus.priceMYR} <span className="text-sm font-normal">one-time</span>
          </p>
          <p className="mt-3 text-sm text-foreground/70">
            Includes {PLANS.plus.durationYears} year of access from purchase. No automatic renewal.
          </p>
        </div>
        <p className="mt-6 font-normal text-foreground/70">
          Payment checkout is coming soon.
        </p>
        <div className="mt-4"><SupportContact topic="payment" inline /></div>
        <MainButton
          href={back}
          className="mt-8"
        >
          {back === ROUTES.match ? "Back to matches" : "Back"}
        </MainButton>
      </section>
    </main>
  );
}

export default function PaymentPage(props: Props) {
  return <Suspense fallback={<LoadingScreen label="Checking account access…" />}><PaymentContent {...props} /></Suspense>;
}
