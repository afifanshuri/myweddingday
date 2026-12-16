import SkipLink from "@/components/commonComponents/SkipLink";
import { SiteFooter } from "@/components/commonComponents/SupportContact";
import "@/css/globals.css";
import AccountAccessProvider from "@/components/commonComponents/AccountAccessProvider";
import PlanSync from "@/components/commonComponents/PlanSync";

import type { Metadata, Viewport } from "next";
import en from "@/i18n/messages/en";
import { SITE_URL } from "@/config/site";
import { DM_Sans, Libre_Baskerville } from "next/font/google";

// Every page names itself first, then the brand (WCAG 2.4.2); the landing page is just the brand.
export const metadata: Metadata = {
  // Makes the share image and other links absolute, as link previews need.
  metadataBase: new URL(SITE_URL),
  title: { default: "myweddingday", template: "%s · myweddingday" },
  description: en.landing.heroText,
  applicationName: "myweddingday",
  // The share image (app/opengraph-image.tsx) is added to these by Next.js; link previews on WhatsApp, Instagram and X.
  openGraph: { type: "website", siteName: "myweddingday", locale: "en_MY", title: en.titles.home, description: en.landing.heroText },
  twitter: { card: "summary_large_image", title: en.titles.home, description: en.landing.heroText },
};

// The page's cream, so the phone's browser bar blends into the page.
export const viewport: Viewport = { themeColor: "#fffaf7" };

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
        <AccountAccessProvider>
          {/* At least a screen tall, so the footer starts below the fold and doesn't jump down as a page loads (CLS, REQ-98). */}
          <div className="min-h-svh">{children}</div>
          <SiteFooter /><PlanSync /></AccountAccessProvider>
      </body>
    </html>
  );
}
