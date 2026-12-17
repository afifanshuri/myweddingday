import "@/css/globals.css";
import type { Metadata } from "next";
import en from "@/i18n/messages/en";
import { Suspense, type ReactNode } from "react";
import { requireRouteAccess } from "@/services/others/pageAccessService";
import { ROUTES } from "@/config/routes";
import LoadingScreen from "@/components/commonComponents/LoadingScreen";

/**
 * The planner's server access check, once for all its pages (REQ-117/118). A shared layout isn't re-rendered when only
 * the step changes, so moving between steps needs no server round trip and shows no loader. Entering the planner,
 * a direct URL and a reload still check first; saves and the search are checked by their own APIs.
 */
async function PlannerAccess({ children }: { children: ReactNode }) {
  await requireRouteAccess(ROUTES.weddingPlan);
  return children;
}

export const metadata: Metadata = { title: en.titles.planner };


export default function VendorsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="mx-auto flex h-full w-full max-w-3xl flex-col px-6 pb-10 pt-10 sm:px-10">
      <Suspense fallback={<LoadingScreen label="Checking account access…" />}>
        <PlannerAccess>{children}</PlannerAccess>
      </Suspense>
    </main>
  );
}
