import "@/css/globals.css";
import type { Metadata } from "next";
import en from "@/i18n/messages/en";

export const metadata: Metadata = { title: en.titles.planner };


export default function VendorsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="mx-auto flex h-full w-full max-w-3xl flex-col px-6 pb-10 pt-10 sm:px-10">
      {children}
    </main>
  );
}
