"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { WaveLogoIcon } from "./icons";
import { createClient } from "../../lib/supabase/client";
import { isSupabaseConfigured } from "../../lib/supabase/config";
import { isAdminRole } from "../../lib/user-roles";

const baseLinkClass =
  "shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition-colors sm:px-3.5 sm:text-sm";

function ProfileMenu({ email, onLogout, mobile = false }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={`relative ${mobile ? "w-full" : ""}`}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className={`${baseLinkClass} flex items-center gap-2 ${
          mobile ? "w-full justify-start" : ""
        } bg-[#003178] text-white hover:bg-[#00265F]`}
      >
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M5 20c.7-3.2 3.2-5 7-5s6.3 1.8 7 5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
        Profil
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 20 20" fill="none">
          <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      </button>
      {isOpen && (
        <div
          role="menu"
          className={`z-20 rounded-xl border border-[#E5E7EB] bg-white p-3 text-[#101828] shadow-lg ${
            mobile ? "mt-1 w-full" : "absolute right-0 top-full mt-2 w-56"
          }`}
        >
          <p className="truncate px-2 py-1 text-xs text-[#6A7282]">Masuk sebagai</p>
          <p className="truncate px-2 pb-2 text-sm font-semibold">{email}</p>
          <Link
            href="/dashboard/profile"
            role="menuitem"
            onClick={() => setIsOpen(false)}
            className="block w-full rounded-lg px-2 py-2 text-sm font-medium hover:bg-[#F3F4F6]"
          >
            Lihat Profil
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsOpen(false);
              onLogout();
            }}
            className="w-full rounded-lg px-2 py-2 text-left text-sm font-medium text-[#B42318] hover:bg-[#FEF3F2]"
          >
            Keluar
          </button>
        </div>
      )}
    </div>
  );
}

export default function SiteNav({ ticketHref }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [sessionError, setSessionError] = useState("");

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const supabase = createClient();
    let isMounted = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      setUser(session?.user ?? null);
      setSessionError("");
    });

    supabase.auth.getUser().then(({ data, error }) => {
      if (!isMounted) return;
      if (error && error.name !== "AuthSessionMissingError") {
        setSessionError(error.message);
        return;
      }
      setUser(data.user);
    }).catch((error) => {
      if (isMounted) {
        setSessionError(error instanceof Error ? error.message : "Gagal memeriksa sesi.");
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      setSessionError(error.message);
      return;
    }
    setUser(null);
    router.replace("/dashboard");
    router.refresh();
  }

  const links = [
    { href: "/dashboard", label: "Beranda", active: pathname === "/dashboard" },
    { href: "/dashboard#destinasi", label: "Destinasi", active: false },
    ...(ticketHref ? [{ href: ticketHref, label: "Pesan Tiket", active: pathname.endsWith("/tiket") }] : []),
    { href: "/dashboard/riwayat", label: "Riwayat Tiket", active: pathname === "/dashboard/riwayat" },
    ...(isAdminRole(user?.app_metadata?.role)
      ? [{ href: "/dashboard/admin", label: "Admin", active: pathname.startsWith("/dashboard/admin") }]
      : []),
  ];

  return (
    <header className="bg-[linear-gradient(90deg,#155DFC_0%,#00B8DB_100%)] shadow-[0_4px_12px_-4px_rgba(0,0,0,0.2)]">
      <div className="mx-auto flex w-full max-w-7xl flex-col px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="flex w-full items-center justify-between gap-2">
          <Link href="/dashboard" className="flex min-w-0 shrink items-center gap-2">
            <WaveLogoIcon />
            <span className="flex min-w-0 flex-col justify-center">
              <span className="font-[family-name:var(--font-libre)] text-lg font-bold leading-tight tracking-tight text-white sm:text-xl">
                Jelajah Brebes
              </span>
              <span className="font-[family-name:var(--font-jetbrains)] text-[9px] uppercase tracking-[0.14em] text-white sm:text-[10px]">
                Central Java, Indonesia
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-label={isMenuOpen ? "Tutup navigasi" : "Buka navigasi"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/30 bg-[#003178] text-white transition-colors hover:bg-[#00265F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:hidden"
          >
            {isMenuOpen ? (
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            ) : (
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            )}
          </button>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-1 md:flex"
          >
            {links.map(({ href, label, active }) => (
              <Link
                key={label}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`${baseLinkClass} ${
                  active ? "bg-white/20 text-white" : "text-white hover:bg-white/10"
                }`}
              >
                {label}
              </Link>
            ))}
            {user ? (
              <ProfileMenu email={user.email ?? "Pengguna"} onLogout={handleLogout} />
            ) : (
              <Link
                href="/auth"
                className={`${baseLinkClass} bg-[#003178] px-4 text-white hover:bg-[#00265F] sm:px-5`}
              >
                Sign In
              </Link>
            )}
          </nav>
        </div>

        <nav
          id="mobile-navigation"
          aria-label="Navigasi utama"
          className={`${isMenuOpen ? "flex" : "hidden"} w-full flex-col gap-1 border-t border-white/20 pt-2 md:hidden`}
        >
          {links.map(({ href, label, active }) => (
            <Link
              key={label}
              href={href}
              onClick={() => setIsMenuOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`w-full ${baseLinkClass} ${
                active ? "bg-white/20 text-white" : "text-white hover:bg-white/10"
              }`}
            >
              {label}
            </Link>
          ))}
          {user ? (
            <ProfileMenu email={user.email ?? "Pengguna"} onLogout={handleLogout} mobile />
          ) : (
            <Link
              href="/auth"
              onClick={() => setIsMenuOpen(false)}
              className={`w-full ${baseLinkClass} bg-[#003178] px-4 text-white hover:bg-[#00265F] sm:px-5`}
            >
              Sign In
            </Link>
          )}
        </nav>
        {sessionError && (
          <p role="status" className="mt-2 text-xs text-white">
            Sesi Supabase tidak dapat diperiksa: {sessionError}
          </p>
        )}
      </div>
    </header>
  );
}
