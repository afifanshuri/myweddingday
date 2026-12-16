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
              {/* Below xl the budget panel sits under the list. Keeping the list at least a screen tall (svh: it doesn't change
                  as the phone's address bar hides) means the panel starts off screen, so it doesn't jump into view as the list
                  loads, errors or comes back empty (CLS, REQ-98). */}
              <div className="min-h-svh w-full min-w-0 flex-1 xl:min-h-0">{vendors}</div>
              <div className="w-full min-w-0 xl:sticky xl:top-6 xl:w-80 xl:shrink-0 xl:self-start">{budget}</div>
            </div>
          </PlanGate>
        </main>
      </MatchGuestGate>
    </div>
  );
}
