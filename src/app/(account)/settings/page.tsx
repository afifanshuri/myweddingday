import { Suspense } from "react";
import { requireRouteAccess } from "@/services/others/pageAccessService";
import { getVerifiedAccountUser } from "@/services/others/accountAccessService";
import { ROUTES } from "@/config/routes";
import { SettingsTitle } from "@/components/commonComponents/SettingsSections";
import SettingsPanel from "@/components/commonComponents/SettingsPanel";
import type { Metadata } from "next";
import en from "@/i18n/messages/en";

export const metadata: Metadata = { title: en.titles.settings };


// Signed-in only, so there is no signed-out shell to validate as an instant navigation (see the account layout).
export const instant = false;

/** The server's own access check; renders nothing (it redirects when the account may not see Settings). */
async function AccessCheck() {
  await requireRouteAccess(ROUTES.settings);
  return null;
}

// Settings opens at once: the title and section list need no server data. Only the account's email and start date
// wait on the server, so they stream into the Account section (REQ-90).
export default function SettingsPage() {
  const account = getVerifiedAccountUser().then((user) => ({ email: user?.email ?? null, createdAt: user?.created_at ?? null }));
  return <main className="mx-auto min-h-screen max-w-5xl space-y-5 px-4 py-6 sm:px-8 sm:py-10">
    <Suspense><AccessCheck /></Suspense>
    <SettingsTitle />
    {/* The panel reads ?section= from the address, which only waits on a direct page load, never on a click. */}
    <Suspense><SettingsPanel account={account} /></Suspense>
  </main>;
}
