import { requireSuperAdminUser } from "../../../../lib/supabase/require-super-admin";
import {
  isSupabaseAdminConfigured,
  listSupabaseUsers,
} from "../../../../lib/supabase/admin";
import UserRoleManager from "../user-role-manager";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const currentUser = await requireSuperAdminUser();

  if (!isSupabaseAdminConfigured()) {
    return (
      <div>
        <h1 className="mb-6 text-3xl font-bold text-[#101828]">Akun dan role</h1>
        <section role="alert" className="rounded-xl border border-[#FEDF89] bg-[#FFFAEB] p-4 text-sm text-[#B54708]">
          Pengelolaan role belum aktif. Tambahkan `SUPABASE_SERVICE_ROLE_KEY` ke `.env.local` di server, lalu restart aplikasi. Jangan pernah memakai awalan `NEXT_PUBLIC_` untuk kunci ini.
        </section>
      </div>
    );
  }

  let users;
  try {
    const managedUsers = await listSupabaseUsers();
    users = managedUsers.map((user) => ({
      id: user.id,
      email: user.email,
      role: user.app_metadata?.role || "user",
    }));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Daftar akun gagal dimuat.";
    return (
      <div>
        <h1 className="mb-6 text-3xl font-bold text-[#101828]">Akun dan role</h1>
        <section role="alert" className="rounded-xl border border-[#FDA29B] bg-[#FEF3F2] p-4 text-sm text-[#B42318]">
          {message}
        </section>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <p className="text-sm font-semibold text-[#007595]">Pengelolaan</p>
        <h1 className="mt-2 text-3xl font-bold text-[#101828]">Akun dan role</h1>
        <p className="mt-2 text-sm text-[#667085]">Atur hak akses setiap akun admin.</p>
      </div>
      <UserRoleManager users={users} currentUserId={currentUser.id} />
    </div>
  );
}
