import AccountNavigation from "@/components/commonComponents/AccountNavigation";
import PlanGate from "@/components/commonComponents/PlanGate";
import MatchGuestGate from "@/components/matchComponents/MatchGuestGate";
import type { Metadata } from "next";
import en from "@/i18n/messages/en";

export const metadata: Metadata = { title: en.titles.results };


export default function MatchLayout({
  children,
  budget,
  vendors,
}: Readonly<{
  children: React.ReactNode;
  budget: React.ReactNode;
  vendors: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <AccountNavigation tone="header" />
      <MatchGuestGate>
        {/* Guests get MatchGuestGate's own <main> instead, so this one is only for signed-in users. */}
        <main className="flex flex-1 flex-col">
          <PlanGate>
            {children}
            <div className="flex flex-col xl:flex-row">
              <div className="w-full min-w-0 flex-1">{vendors}</div>
              <div className="w-full min-w-0 xl:sticky xl:top-6 xl:w-80 xl:shrink-0 xl:self-start">{budget}</div>
            </div>
          </PlanGate>
        </main>
      </MatchGuestGate>
    </div>
  );
}
