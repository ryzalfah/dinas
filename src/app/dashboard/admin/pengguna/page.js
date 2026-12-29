import { requireSuperAdminUser } from "../../../../lib/require-super-admin";
import { listUsers } from "../../../../lib/mysql-users";
import UserRoleManager from "../user-role-manager";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const currentUser = await requireSuperAdminUser();

  let users;
  try {
    users = await listUsers();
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
