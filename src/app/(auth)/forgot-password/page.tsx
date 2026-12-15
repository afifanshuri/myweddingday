import { Suspense } from "react";
import ForgotPasswordForm from "@/components/authComponents/ForgotPasswordForm";
import { redirectSignedInUser } from "@/services/others/pageAccessService";
import LoadingScreen from "@/components/commonComponents/LoadingScreen";
import type { Metadata } from "next";
import en from "@/i18n/messages/en";

export const metadata: Metadata = { title: en.titles.forgotPassword };


async function ForgotPasswordContent() {
  await redirectSignedInUser();
  return <ForgotPasswordForm />;
}
export default function ForgotPasswordPage() {
  return <Suspense fallback={<LoadingScreen label="Checking account access…" />}><ForgotPasswordContent /></Suspense>;
}
