import { Suspense } from "react";
import LoginForm from "@/components/commonComponents/LoginForm";
import { redirectSignedInUser } from "@/services/others/pageAccessService";
import LoadingScreen from "@/components/commonComponents/LoadingScreen";
import type { Metadata } from "next";
import en from "@/i18n/messages/en";

// The same page shows the sign-up form with ?mode=signup, so its title follows. Reading searchParams makes the
// metadata request-time, which is fine here: the page's content already waits on the account check in Suspense.
export async function generateMetadata({ searchParams }: PageProps<"/login">): Promise<Metadata> {
  const { mode } = await searchParams;
  return { title: mode === "signup" ? en.titles.createAccount : en.titles.signIn };
}


async function LoginContent() {
  await redirectSignedInUser();
  return <LoginForm />;
}
export default function LoginPage() {
  return <Suspense fallback={<LoadingScreen label="Checking account access…" />}><LoginContent /></Suspense>;
}
