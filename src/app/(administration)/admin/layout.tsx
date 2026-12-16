import { ROUTES } from "@/config/routes";
import MainButton from "@/components/commonComponents/MainButton";
import AdminAccessBoundary from "@/components/adminComponents/AdminAccessBoundary";
import AccountNavigation from "@/components/commonComponents/AccountNavigation";
import type { Metadata } from "next";
import en from "@/i18n/messages/en";

export const metadata: Metadata = { title: en.titles.admin };


export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // data-no-footer: admin pages have no site footer (TASK-59).
  return <><span data-no-footer hidden /><AdminAccessBoundary>
    <AccountNavigation>
      <MainButton href={ROUTES.admin} variant="ghost" size="small">Vendors</MainButton>
      <MainButton href={ROUTES.adminLinks} variant="ghost" size="small">Submission links</MainButton>
      <MainButton href={ROUTES.adminUsers} variant="ghost" size="small">Users & access</MainButton>
    </AccountNavigation>
    {children}
  </AdminAccessBoundary></>;
}
