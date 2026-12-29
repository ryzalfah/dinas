import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdminUser } from "../../../lib/supabase/require-admin";
import { isSuperAdminRole } from "../../../lib/user-roles";

export default async function AdminDashboardPage({ searchParams }) {
  const currentUser = await requireAdminUser();
  const params = await searchParams;
  if (typeof params?.edit === "string") {
    redirect(`/dashboard/admin/destinasi/${encodeURIComponent(params.edit)}`);
  }

  const sections = [
    {
      href: "/dashboard/admin/destinasi",
      title: "Destinasi wisata",
      description: "Tambah, edit, dan atur informasi destinasi wisata.",
      action: "Kelola destinasi",
    },
    {
      href: "/dashboard/admin/pengunjung",
      title: "Data pengunjung",
      description: "Input data harian atau impor laporan dari Excel.",
      action: "Kelola data pengunjung",
    },
    {
      href: "/dashboard/admin/pembayaran",
      title: "Konfirmasi pembayaran",
      description: "Tinjau pembayaran dan catat konfirmasi manual.",
      action: "Kelola pembayaran",
    },
    {
      href: "/dashboard/admin/pengguna",
      title: "Akun dan role",
      description: "Atur akses admin dan super admin.",
      action: "Kelola akun",
    },
  ].filter((section) => (
    section.href !== "/dashboard/admin/pengguna"
    || isSuperAdminRole(currentUser.app_metadata?.role)
  ));

  return (
    <div>
      <div className="mb-8">
        <p className="text-sm font-semibold text-[#007595]">Area pengelola</p>
        <h1 className="mt-2 text-3xl font-bold text-[#101828]">Panel admin</h1>
        <p className="mt-2 text-sm text-[#667085]">
          Pilih bagian yang ingin Anda kelola.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map((section) => (
          <Link
            key={section.href}
            href={section.href}
            className="group rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm transition hover:border-[#9ADBEA] hover:shadow-md"
          >
            <h2 className="text-lg font-bold text-[#101828]">{section.title}</h2>
            <p className="mt-2 min-h-12 text-sm leading-6 text-[#667085]">
              {section.description}
            </p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#007595]">
              {section.action}
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
