"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminSectionNav({ isSuperAdmin }) {
  const pathname = usePathname();
  const links = [
    { href: "/dashboard/admin", label: "Ringkasan", matches: (path) => path === "/dashboard/admin" },
    { href: "/dashboard/admin/destinasi", label: "Destinasi", matches: (path) => path.startsWith("/dashboard/admin/destinasi") },
    { href: "/dashboard/admin/pembayaran", label: "Pembayaran", matches: (path) => path.startsWith("/dashboard/admin/pembayaran") },
    { href: "/dashboard/admin/pengunjung", label: "Data pengunjung", matches: (path) => path.startsWith("/dashboard/admin/pengunjung") },
    { href: "/dashboard/admin/verifikasi", label: "Verifikasi tiket", matches: (path) => path.startsWith("/dashboard/admin/verifikasi") },
    ...(isSuperAdmin
      ? [{ href: "/dashboard/admin/pengguna", label: "Akun dan role", matches: (path) => path === "/dashboard/admin/pengguna" }]
      : []),
  ];

  return (
    <nav aria-label="Navigasi admin" className="flex gap-2 overflow-x-auto border-b border-[#E5E7EB] pb-3">
      {links.map(({ href, label, matches }) => {
        const active = matches(pathname);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
              active
                ? "bg-[#E6F7FB] text-[#006B84]"
                : "text-[#475467] hover:bg-white hover:text-[#101828]"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
