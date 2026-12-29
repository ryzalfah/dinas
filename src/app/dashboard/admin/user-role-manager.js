"use client";

import { useActionState } from "react";
import { setUserRole } from "./actions";

const ROLE_LABELS = {
  user: "Pengguna",
  admin: "Admin",
  super_admin: "Super admin",
};

export default function UserRoleManager({ users, currentUserId }) {
  const [state, formAction, isPending] = useActionState(setUserRole, {});

  return (
    <section className="mb-8 overflow-hidden rounded-2xl border border-[#D1E9FF] bg-white shadow-sm">
      <div className="border-b border-[#EAECF0] px-5 py-4 sm:px-7">
        <h2 className="font-bold text-[#101828]">Kelola role akun</h2>
        <p className="mt-1 text-sm text-[#667085]">
          Admin mengelola destinasi dan data pengunjung. Super admin memiliki akses tersebut serta dapat mengatur role akun.
        </p>
      </div>

      <div className="space-y-4 p-5 sm:p-7">
        {state.error && (
          <p role="alert" className="rounded-lg bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]">
            {state.error}
          </p>
        )}
        {state.success && (
          <p role="status" className="rounded-lg bg-[#ECFDF3] px-4 py-3 text-sm text-[#027A48]">
            {state.success}
          </p>
        )}

        {users.length === 0 ? (
          <p className="text-sm text-[#667085]">Belum ada akun.</p>
        ) : (
          <ul className="divide-y divide-[#EAECF0]">
            {users.map((user) => {
              const role = Object.hasOwn(ROLE_LABELS, user.role) ? user.role : "user";
              const isCurrentUser = user.id === currentUserId;

              return (
                <li
                  key={user.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="break-all text-sm font-semibold text-[#101828]">
                      {user.email || "Email tidak tersedia"}
                      {isCurrentUser && <span className="ml-2 text-xs font-normal text-[#667085]">(Anda)</span>}
                    </p>
                    <p className="mt-1 text-xs text-[#667085]">
                      Role saat ini: {ROLE_LABELS[role]}
                    </p>
                  </div>
                  <form action={formAction} className="flex flex-col gap-2 sm:flex-row">
                    <input type="hidden" name="user_id" value={user.id} />
                    <select
                      name="role"
                      defaultValue={role}
                      disabled={isPending || isCurrentUser}
                      aria-label={`Role untuk ${user.email || "akun"}`}
                      className="rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-sm disabled:bg-[#F2F4F7]"
                    >
                      {Object.entries(ROLE_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      disabled={isPending || isCurrentUser}
                      className="rounded-lg bg-[#0092B8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#007ea3] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Simpan role
                    </button>
                  </form>
                </li>
              );
            })}
          </ul>
        )}
        <p className="text-xs text-[#667085]">
          Akun yang baru diubah perlu keluar lalu masuk kembali agar role terbaru berlaku.
        </p>
      </div>
    </section>
  );
}
