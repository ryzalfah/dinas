"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "../../lib/supabase/client";

function WaveLogoIcon({ className }) {
  return (
    <svg
      className={className}
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M2.6665 7.99999C3.4665 8.66666 4.2665 9.33332 5.99984 9.33332C9.33317 9.33332 9.33317 6.66666 12.6665 6.66666C16.1332 6.66666 15.8665 9.33332 19.3332 9.33332C22.6665 9.33332 22.6665 6.66666 25.9998 6.66666C27.7332 6.66666 28.5332 7.33332 29.3332 7.99999"
        stroke="currentColor"
        strokeWidth="2.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.6665 16C3.4665 16.6667 4.2665 17.3333 5.99984 17.3333C9.33317 17.3333 9.33317 14.6667 12.6665 14.6667C16.1332 14.6667 15.8665 17.3333 19.3332 17.3333C22.6665 17.3333 22.6665 14.6667 25.9998 14.6667C27.7332 14.6667 28.5332 15.3333 29.3332 16"
        stroke="currentColor"
        strokeWidth="2.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.6665 24C3.4665 24.6667 4.2665 25.3333 5.99984 25.3333C9.33317 25.3333 9.33317 22.6667 12.6665 22.6667C16.1332 22.6667 15.8665 25.3333 19.3332 25.3333C22.6665 25.3333 22.6665 22.6667 25.9998 22.6667C27.7332 22.6667 28.5332 23.3333 29.3332 24"
        stroke="currentColor"
        strokeWidth="2.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg width="16" height="18" viewBox="0 0 16 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M8 8C6.9 8 5.95833 7.60833 5.175 6.825C4.39167 6.04167 4 5.1 4 4C4 2.9 4.39167 1.95833 5.175 1.175C5.95833 0.391667 6.9 0 8 0C9.1 0 10.0417 0.391667 10.825 1.175C11.6083 1.95833 12 2.9 12 4C12 5.1 11.6083 6.04167 10.825 6.825C10.0417 7.60833 9.1 8 8 8ZM0 16V13.2C0 12.6333 0.145833 12.1125 0.4375 11.6375C0.729167 11.1625 1.11667 10.8 1.6 10.55C2.63333 10.0333 3.68333 9.64583 4.75 9.3875C5.81667 9.12917 6.9 9 8 9C9.1 9 10.1833 9.12917 11.25 9.3875C12.3167 9.64583 13.3667 10.0333 14.4 10.55C14.8833 10.8 15.2708 11.1625 15.5625 11.6375C15.8542 12.1125 16 12.6333 16 13.2V16H0Z"
        fill="#737783"
      />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="20" height="16" viewBox="0 0 20 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M2 16C1.45 16 0.979167 15.8042 0.5875 15.4125C0.195833 15.0208 0 14.55 0 14V2C0 1.45 0.195833 0.979167 0.5875 0.5875C0.979167 0.195833 1.45 0 2 0H18C18.55 0 19.0208 0.195833 19.4125 0.5875C19.8042 0.979167 20 1.45 20 2V14C20 14.55 19.8042 15.0208 19.4125 15.4125C19.0208 15.8042 18.55 16 18 16H2ZM10 9L2 4V14H18V4L10 9ZM10 7L18 2H2L10 7ZM2 4V2V4V14V4Z"
        fill="#737783"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="16" height="21" viewBox="0 0 16 21" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M2 21C1.45 21 0.979167 20.8042 0.5875 20.4125C0.195833 20.0208 0 19.55 0 19V9C0 8.45 0.195833 7.97917 0.5875 7.5875C0.979167 7.19583 1.45 7 2 7H3V5C3 3.61667 3.4875 2.4375 4.4625 1.4625C5.4375 0.4875 6.61667 0 8 0C9.38333 0 10.5625 0.4875 11.5375 1.4625C12.5125 2.4375 13 3.61667 13 5V7H14C14.55 7 15.0208 7.19583 15.4125 7.5875C15.8042 7.97917 16 8.45 16 9V19C16 19.55 15.8042 20.0208 15.4125 20.4125C15.0208 20.8042 14.55 21 14 21H2ZM2 19H14V9H2V19ZM8 16C8.55 16 9.02083 15.8042 9.4125 15.4125C9.80417 15.0208 10 14.55 10 14C10 13.45 9.80417 12.9792 9.4125 12.5875C9.02083 12.1958 8.55 12 8 12C7.45 12 6.97917 12.1958 6.5875 12.5875C6.19583 12.9792 6 13.45 6 14C6 14.55 6.19583 15.0208 6.5875 15.4125C6.97917 15.8042 7.45 16 8 16ZM5 7H11V5C11 4.16667 10.7083 3.45833 10.125 2.875C9.54167 2.29167 8.83333 2 8 2C7.16667 2 6.45833 2.29167 5.875 2.875C5.29167 3.45833 5 4.16667 5 5V7Z"
        fill="#737783"
      />
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M8.6 14.6L15.65 7.55L14.25 6.15L8.6 11.8L5.75 8.95L4.35 10.35L8.6 14.6ZM10 20C8.61667 20 7.31667 19.7375 6.1 19.2125C4.88333 18.6875 3.825 17.975 2.925 17.075C2.025 16.175 1.3125 15.1167 0.7875 13.9C0.2625 12.6833 0 11.3833 0 10C0 8.61667 0.2625 7.31667 0.7875 6.1C1.3125 4.88333 2.025 3.825 2.925 2.925C3.825 2.025 4.88333 1.3125 6.1 0.7875C7.31667 0.2625 8.61667 0 10 0C11.3833 0 12.6833 0.2625 13.9 0.7875C15.1167 1.3125 16.175 2.025 17.075 2.925C17.975 3.825 18.6875 4.88333 19.2125 6.1C19.7375 7.31667 20 8.61667 20 10C20 11.3833 19.7375 12.6833 19.2125 13.9C18.6875 15.1167 17.975 16.175 17.075 17.075C16.175 17.975 15.1167 18.6875 13.9 19.2125C12.6833 19.7375 11.3833 20 10 20Z"
        fill="#737783"
      />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg width="22" height="15" viewBox="0 0 22 15" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M11 12C12.25 12 13.3125 11.5625 14.1875 10.6875C15.0625 9.8125 15.5 8.75 15.5 7.5C15.5 6.25 15.0625 5.1875 14.1875 4.3125C13.3125 3.4375 12.25 3 11 3C9.75 3 8.6875 3.4375 7.8125 4.3125C6.9375 5.1875 6.5 6.25 6.5 7.5C6.5 8.75 6.9375 9.8125 7.8125 10.6875C8.6875 11.5625 9.75 12 11 12ZM11 10.2C10.25 10.2 9.6125 9.9375 9.0875 9.4125C8.5625 8.8875 8.3 8.25 8.3 7.5C8.3 6.75 8.5625 6.1125 9.0875 5.5875C9.6125 5.0625 10.25 4.8 11 4.8C11.75 4.8 12.3875 5.0625 12.9125 5.5875C13.4375 6.1125 13.7 6.75 13.7 7.5C13.7 8.25 13.4375 8.8875 12.9125 9.4125C12.3875 9.9375 11.75 10.2 11 10.2ZM11 15C8.56667 15 6.35 14.3208 4.35 12.9625C2.35 11.6042 0.9 9.78333 0 7.5C0.9 5.21667 2.35 3.39583 4.35 2.0375C6.35 0.679167 8.56667 0 11 0C13.4333 0 15.65 0.679167 17.65 2.0375C19.65 3.39583 21.1 5.21667 22 7.5C21.1 9.78333 19.65 11.6042 17.65 12.9625C15.65 14.3208 13.4333 15 11 15Z"
        fill="#737783"
      />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M10.1458 7.5H0V5.83333H10.1458L5.47917 1.16667L6.66667 0L13.3333 6.66667L6.66667 13.3333L5.47917 12.1667L10.1458 7.5Z" fill="white" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M4.43333 12.25L3.325 10.3833L1.225 9.91667L1.42917 7.75833L0 6.125L1.42917 4.49167L1.225 2.33333L3.325 1.86667L4.43333 0L6.41667 0.845833L8.4 0L9.50833 1.86667L11.6083 2.33333L11.4042 4.49167L12.8333 6.125L11.4042 7.75833L11.6083 9.91667L9.50833 10.3833L8.4 12.25L6.41667 11.4042L4.43333 12.25Z"
        fill="white"
      />
    </svg>
  );
}

function LeafIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M1.4 8.51218C0.9625 8.07468 0.619792 7.56912 0.371875 6.99551C0.123958 6.4219 0 5.82885 0 5.21635C0 4.60385 0.116667 3.99864 0.35 3.40072C0.583333 2.8028 0.9625 2.24135 1.4875 1.71635C2.0625 1.14135 2.79792 0.681346 3.75 0.412179C4.70208 0.143012 5.99618 0.0392628 7.7 0.0100962C8.24444 0.0100962 8.75972 0.0149573 9.24583 0.0246794C9.30694 1.14274 9.33125 2.09065 9.30208 2.95593C9.27292 3.82121 9.19271 4.60142 9.06146 5.29655C8.93021 5.99169 8.74549 6.59933 8.50729 7.11947C8.2691 7.63961 7.975 8.07468 7.625 8.42468C7.10972 8.93996 6.56285 9.31669 5.98437 9.55489C5.4059 9.79308 4.81528 9.91218 4.2125 9.91218C3.58056 9.91218 2.96319 9.78822 2.36042 9.5403C1.75764 9.29239 1.2375 8.94968 0.8 8.51218Z"
        fill="white"
      />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5 shrink-0"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.31v2.77h3.57c2.08-1.91 3.27-4.73 3.27-8.09Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.85 0-5.27-1.92-6.13-4.5H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.87 14.13a6.6 6.6 0 0 1 0-4.26V7.03H2.18a11 11 0 0 0 0 9.94l3.69-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.55 10.55 0 0 0 12 0 11 11 0 0 0 2.18 7.03l3.69 2.84c.86-2.58 3.28-4.5 6.13-4.5Z"
      />
    </svg>
  );
}

const inputClass =
  "w-full rounded-xl bg-[#E6F6FF] py-4 pl-12 pr-4 text-base text-[#434652] placeholder:text-[#C3C6D4] outline-none focus:ring-2 focus:ring-[#003178]";

function AuthPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [oauthErrorDismissed, setOauthErrorDismissed] = useState(false);

  const isRegister = mode === "register";
  const oauthErrorMessage =
    searchParams.get("error") === "google_auth_failed"
      ? "Login dengan Google gagal. Silakan coba lagi atau periksa konfigurasi Google di Supabase."
      : "";

  function getReturnTo() {
    const requestedPath = new URLSearchParams(window.location.search).get("returnTo");
    return requestedPath?.startsWith("/dashboard/") && !requestedPath.startsWith("//")
      ? requestedPath
      : "/dashboard";
  }

  function getCallbackUrl() {
    const callbackUrl = new URL("/auth/callback", window.location.origin);
    callbackUrl.searchParams.set("returnTo", getReturnTo());
    return callbackUrl.toString();
  }

  async function handleGoogleAuth() {
    setAuthError("");
    setAuthMessage("");
    setOauthErrorDismissed(true);
    setIsSubmitting(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: getCallbackUrl() },
      });
      if (error) throw error;
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      setAuthError(
        message.includes("provider is not enabled")
          ? "Login Google belum diaktifkan. Aktifkan provider Google dan tambahkan OAuth Client ID serta Client Secret di pengaturan Supabase."
          : message || "Tidak dapat masuk dengan Google."
      );
      setIsSubmitting(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setAuthError("");
    setAuthMessage("");
    setOauthErrorDismissed(true);

    const formData = new FormData(event.currentTarget);
    if (isRegister && formData.get("password") !== formData.get("confirm")) {
      setAuthError("Konfirmasi password tidak sama.");
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = createClient();
      const email = String(formData.get("email")).trim();
      const password = String(formData.get("password"));

      if (isRegister) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: String(formData.get("full_name")).trim() },
            emailRedirectTo: getCallbackUrl(),
          },
        });
        if (error) throw error;

        if (!data.session) {
          setAuthMessage("Pendaftaran berhasil. Silakan cek email untuk mengonfirmasi akun Anda.");
          return;
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }

      router.replace(getReturnTo());
      router.refresh();
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Autentikasi gagal. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-stretch bg-white">
      <div className="relative hidden w-[42%] overflow-hidden lg:block">
        <Image
          src="https://api.builder.io/api/v1/image/assets/TEMP/3116f4a2d0d69257c6b9f723f19cb53d3cf17b18?width=1493"
          alt=""
          fill
          sizes="42vw"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,49,120,0.80)_0%,rgba(0,49,120,0.20)_50%,rgba(0,49,120,0.00)_100%)]" />

        <div className="absolute left-16 top-16 flex items-center gap-3">
          <button onClick={() => router.push("/dashboard")} className="flex items-center gap-2">
            <WaveLogoIcon />
            <div className="flex flex-col justify-center text-left">
              <span className="font-[family-name:var(--font-libre)] text-xl font-bold tracking-tight text-white">
                Jelajah Brebes
              </span>
            </div>
            </button>
        </div>

        <div className="absolute left-10 right-10 top-1/3 flex max-w-[576px] flex-col gap-6 xl:left-16 xl:right-16">
          <h1 className="font-[family-name:var(--font-manrope)] text-4xl font-extrabold leading-[1.1] tracking-[-1.12px] text-white xl:text-[56px]">
            The Gateway to Java&apos;s Hidden Heritage.
          </h1>
          <p className="text-lg leading-[1.6] text-white/90">
            Join our community of explorers. Access exclusive heritage tours, book eco-stays in
            hidden waterfalls, and plan your journey through the legendary tea gardens of Central
            Java.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <span className="flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-[0.6px] text-white backdrop-blur-md">
              <ShieldIcon /> Verified Stays
            </span>
            <span className="flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-[0.6px] text-white backdrop-blur-md">
              <LeafIcon /> Sustainable Tourism
            </span>
          </div>
        </div>

        <span className="absolute bottom-16 left-16 text-xs font-semibold tracking-[0.6px] text-white/60">
          © 2026 Dinas Kebudayaan dan Pariwisata Kab. Brebes. Semua hak dilindungi.
        </span>
      </div>

      <div className="flex w-full items-center justify-center px-4 py-8 sm:px-6 sm:py-12 lg:w-[58%] lg:px-10 xl:px-16">
        <div className="flex w-full max-w-[448px] flex-col gap-7 sm:gap-10">
          <Link
            href="/dashboard"
            className="flex w-fit items-center gap-2 text-sm font-semibold text-[#003178] transition-colors hover:text-[#005F78] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#003178]"
          >
            <span aria-hidden="true">←</span>
            Kembali ke Dashboard
          </Link>

          <div className="flex flex-col gap-2">
            <h2 className="font-[family-name:var(--font-manrope)] text-2xl font-bold leading-10 text-[#071E27] sm:text-[32px]">
              {isRegister ? "Create an account" : "Welcome back"}
            </h2>
            <p className="text-base leading-6 text-[#434652]">
              {isRegister
                ? "Start your adventure in the heart of Central Java."
                : "Log in to continue your journey through Central Java."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {authMessage && (
              <p role="status" className="rounded-lg bg-[#F0FDF4] px-4 py-3 text-sm leading-5 text-[#166534]">
                {authMessage}
              </p>
            )}

            {isRegister && (
              <div className="flex flex-col gap-2">
                <label htmlFor="name" className="text-xs font-semibold tracking-[0.6px] text-[#434652]">
                  Full Name
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2">
                    <UserIcon />
                  </span>
                  <input
                    id="name"
                    name="full_name"
                    type="text"
                    required
                    placeholder="Enter your full name"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-xs font-semibold tracking-[0.6px] text-[#434652]">
                Email Address
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2">
                  <MailIcon />
                </span>
                <input id="email" name="email" type="email" required placeholder="name@example.com" className={inputClass} />
              </div>
            </div>

            {isRegister ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-1 flex-col gap-2">
                  <label htmlFor="password" className="text-xs font-semibold tracking-[0.6px] text-[#434652]">
                    Password
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2">
                      <LockIcon />
                    </span>
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="••••••••"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="flex flex-1 flex-col gap-2">
                  <label htmlFor="confirm" className="text-xs font-semibold tracking-[0.6px] text-[#434652]">
                    Confirm
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2">
                      <CheckCircleIcon />
                    </span>
                    <input
                      id="confirm"
                      name="confirm"
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      placeholder="••••••••"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="password" className="text-xs font-semibold tracking-[0.6px] text-[#434652]">
                    Password
                  </label>
                </div>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2">
                    <LockIcon />
                  </span>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-4 top-1/2 -translate-y-1/2"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    <EyeIcon />
                  </button>
                </div>
              </div>
            )}

            {isRegister ? (
              <label className="flex items-center gap-3 py-2">
                <input
                  type="checkbox"
                  required
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="h-5 w-5 shrink-0 rounded border border-[#C3C6D4] accent-[#003178]"
                />
                <span className="text-xs font-semibold tracking-[0.6px] text-[#434652]">
                  I agree to the <span className="text-[#003178]">Terms of Service</span> and{" "}
                  <span className="text-[#003178]">Privacy Policy</span>.
                </span>
              </label>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#003178] py-4 font-[family-name:var(--font-manrope)] text-base font-bold text-white shadow-[0_10px_30px_0_rgba(13,71,161,0.15)] disabled:cursor-wait disabled:opacity-70"
            >
              {isSubmitting ? "Memproses..." : isRegister ? "Sign Up" : "Sign In"}
              <ArrowRightIcon />
            </button>

            {(authError || (!oauthErrorDismissed && oauthErrorMessage)) && (
              <p role="alert" className="text-sm font-medium text-red-700">
                {authError || oauthErrorMessage}
              </p>
            )}

            <div className="flex items-center gap-4">
              <div className="h-px flex-1 border-t border-[#CFE6F2]" />
              <span className="text-xs font-semibold uppercase tracking-[1.2px] text-[#737783]">
                {isRegister ? "Or register with" : "Or log in with"}
              </span>
              <div className="h-px flex-1 border-t border-[#CFE6F2]" />
            </div>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleGoogleAuth}
              className="flex items-center justify-center gap-3 rounded-xl border border-[#C3C6D4] py-3 text-base text-[#071E27] disabled:cursor-wait disabled:opacity-70"
            >
              <GoogleIcon />
              Google
            </button>
          </form>

          <p className="text-center text-base text-[#434652]">
            {isRegister ? "Already have an account? " : "Don't have an account? "}
            <button
              type="button"
              onClick={() => setMode(isRegister ? "login" : "register")}
              className="font-semibold text-[#003178]"
            >
              {isRegister ? "Log in now" : "Sign up"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <AuthPageContent />
    </Suspense>
  );
}
