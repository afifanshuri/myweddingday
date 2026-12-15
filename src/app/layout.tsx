import SkipLink from "@/components/commonComponents/SkipLink";
import "@/css/globals.css";
import AccountAccessProvider from "@/components/commonComponents/AccountAccessProvider";
import PlanSync from "@/components/commonComponents/PlanSync";

import type { Metadata } from "next";
import { DM_Sans, Libre_Baskerville } from "next/font/google";

// Every page names itself first, then the brand (WCAG 2.4.2); the landing page is just the brand.
export const metadata: Metadata = { title: { default: "myweddingday", template: "%s · myweddingday" } };

const bodyFont = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const headingFont = Libre_Baskerville({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-heading",
  display: "swap",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className={`${bodyFont.variable} ${headingFont.variable}`}>
        <SkipLink />
        <AccountAccessProvider>{children}<PlanSync /></AccountAccessProvider>
      </body>
    </html>
  );
}
