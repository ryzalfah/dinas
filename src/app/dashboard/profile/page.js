import SiteNav from "../site-nav";
import { requireAuthenticatedUser } from "../../../lib/require-user";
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
            createdAt={user.createdAt}
            profile={{
              fullName: user.name ?? "",
              phone: user.phone ?? "",
              address: user.address ?? "",
              city: user.city ?? "",
              bio: user.bio ?? "",
              avatarUrl: user.image ?? "",
            }}
          />
        </div>
      </main>
    </div>
  );
}
