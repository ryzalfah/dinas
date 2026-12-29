"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { authClient } from "../../../lib/auth-client";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!token) {
      setError("Tautan reset tidak valid atau sudah kedaluwarsa. Minta tautan baru.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Konfirmasi kata sandi tidak sama.");
      return;
    }
    setIsSubmitting(true);
    try {
      const { error: resetError } = await authClient.resetPassword({
        newPassword: password,
        token,
      });
      if (resetError) throw resetError;
      router.replace("/auth?password_reset=success");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Kata sandi gagal diubah.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-[#101828]">Atur kata sandi baru</h1>
        {!token ? (
          <div className="mt-4 space-y-4">
            <p role="alert" className="text-sm text-[#B42318]">
              Tautan reset tidak valid atau kedaluwarsa. Minta tautan pemulihan baru.
            </p>
            <Link href="/auth/forgot-password" className="text-sm font-semibold text-[#007595] hover:underline">
              Minta tautan baru
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block text-sm font-medium text-[#344054]">
              Kata sandi baru
              <input
                type="password"
                required
                minLength={8}
                maxLength={128}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-1 w-full rounded-lg border border-[#D1D5DD] px-3 py-2.5"
              />
            </label>
            <label className="block text-sm font-medium text-[#344054]">
              Konfirmasi kata sandi
              <input
                type="password"
                required
                minLength={8}
                maxLength={128}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="mt-1 w-full rounded-lg border border-[#D1D5DD] px-3 py-2.5"
              />
            </label>
            {error && <p role="alert" className="text-sm text-[#B42318]">{error}</p>}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-[#003178] px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
            >
              {isSubmitting ? "Menyimpan..." : "Simpan kata sandi"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}

export default function ResetPasswordPage() {
  return <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC]" />}><ResetPasswordForm /></Suspense>;
}
