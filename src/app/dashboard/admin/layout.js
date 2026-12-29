import SiteNav from "../site-nav";
import { requireAdminUser } from "../../../lib/supabase/require-admin";
import { isSuperAdminRole } from "../../../lib/user-roles";
import AdminSectionNav from "./section-nav";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }) {
  const currentUser = await requireAdminUser();

  return (
    <div className="flex flex-1 flex-col bg-[#F8FAFC] font-[family-name:var(--font-inter)]">
      <SiteNav />
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <AdminSectionNav isSuperAdmin={isSuperAdminRole(currentUser.app_metadata?.role)} />
        <main className="py-6">{children}</main>
      </div>
    </div>
  );
}
