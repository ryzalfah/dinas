import SiteNav from "../site-nav";
import { requireAuthenticatedUser } from "../../../lib/supabase/require-user";
import ProfileForm from "./profile-form";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await requireAuthenticatedUser("/dashboard/profile");

  return (
    <div className="flex flex-1 flex-col bg-[#F8FAFC] font-[family-name:var(--font-inter)]">
      <SiteNav />
      <main className="w-full flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="mx-auto w-full max-w-3xl">
          <div className="mb-8">
            <p className="text-sm font-semibold text-[#007595]">Akun Anda</p>
            <h1 className="mt-2 text-3xl font-bold text-[#101828]">Profil</h1>
            <p className="mt-2 text-sm text-[#4A5565]">
              Perbarui informasi profil yang digunakan pada akun Anda.
            </p>
          </div>
          <ProfileForm
            email={user.email ?? ""}
            createdAt={user.created_at}
            profile={{
              fullName: user.user_metadata?.full_name ?? "",
              phone: user.user_metadata?.phone ?? "",
              address: user.user_metadata?.address ?? "",
              city: user.user_metadata?.city ?? "",
              bio: user.user_metadata?.bio ?? "",
              avatarUrl: user.user_metadata?.avatar_url ?? user.user_metadata?.picture ?? "",
            }}
          />
        </div>
      </main>
    </div>
  );
}
