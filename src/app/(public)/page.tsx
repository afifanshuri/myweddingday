import { Suspense } from "react";
import type { Metadata } from "next";
import en from "@/i18n/messages/en";

// Home only: brand first, then what the site does (for search results and shared links).
export const metadata: Metadata = { title: { absolute: en.titles.home } };
import { redirect } from "next/navigation";
import LandingPage from "@/components/homeComponents/LandingPage";
import { resolveLoginDestination } from "@/services/others/loginRoutingService";
import LoadingScreen from "@/components/commonComponents/LoadingScreen";

async function HomeContent() {
  const destination = await resolveLoginDestination();
  if (destination) redirect(destination);
  return <LandingPage />;
}

export default function Home() {
  return <Suspense fallback={<LoadingScreen label="Loading…" />}>
    <HomeContent />
  </Suspense>;
}
