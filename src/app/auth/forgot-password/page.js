"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { authClient } from "../../../lib/auth-client";

function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSubmitting(true);
    try {
      const { error: requestError } = await authClient.requestPasswordReset({
        email: email.trim(),
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });
      if (requestError) throw requestError;
      setMessage("Jika alamat email terdaftar, tautan pemulihan akan dikirim ke email tersebut.");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Permintaan pemulihan gagal.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-[#101828]">Lupa kata sandi</h1>
        <p className="mt-2 text-sm leading-6 text-[#667085]">
          Masukkan email akun. Jika terdaftar, kami akan mengirim tautan untuk mengatur ulang kata sandi.
        </p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-[#344054]">
            Email
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full rounded-lg border border-[#D1D5DD] px-3 py-2.5"
            />
          </label>
          {error && <p role="alert" className="text-sm text-[#B42318]">{error}</p>}
          {message && <p role="status" className="text-sm text-[#027A48]">{message}</p>}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-[#003178] px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            {isSubmitting ? "Mengirim..." : "Kirim tautan pemulihan"}
          </button>
        </form>
        <Link href="/auth" className="mt-5 inline-block text-sm font-semibold text-[#007595] hover:underline">
          Kembali ke login
        </Link>
      </section>
    </main>
  );
}

export default function ForgotPasswordPage() {
  return <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC]" />}><ForgotPasswordForm /></Suspense>;
}
