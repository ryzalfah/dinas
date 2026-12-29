"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const MAX_AVATAR_SIZE = 2 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
const INPUT_CLASS =
  "mt-2 w-full rounded-xl border border-[#D1D5DC] bg-white px-4 py-3 text-sm text-[#101828] outline-none transition focus:border-[#0092B8] focus:ring-2 focus:ring-[#0092B8]/15";

function formatCreatedAt(value) {
  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function ProfileForm({ email, createdAt, profile }) {
  const [form, setForm] = useState({
    fullName: profile.fullName,
    phone: profile.phone,
    address: profile.address,
    city: profile.city,
    bio: profile.bio,
  });
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl);
  const [avatarFile, setAvatarFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!previewUrl) return undefined;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function selectAvatar(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");
    setMessage("");

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      setError("Format foto harus JPG, PNG, atau WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_AVATAR_SIZE) {
      setError("Ukuran foto maksimal 2 MB.");
      event.target.value = "";
      return;
    }

    setAvatarFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSaving(true);

    try {
      if (!form.fullName.trim()) {
        throw new Error("Nama lengkap wajib diisi.");
      }

      let nextAvatarUrl = avatarUrl;
      if (avatarFile) {
        const uploadForm = new FormData();
        uploadForm.set("kind", "avatar");
        uploadForm.set("file", avatarFile);
        const uploadResponse = await fetch("/api/uploads", {
          method: "POST",
          body: uploadForm,
        });
        const uploadResult = await uploadResponse.json();
        if (!uploadResponse.ok) {
          throw new Error(uploadResult.error || "Foto profil gagal diunggah.");
        }
        nextAvatarUrl = uploadResult.url;
      }

      const updateResponse = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.fullName.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          bio: form.bio.trim(),
          image: nextAvatarUrl,
        }),
      });
      const updateResult = await updateResponse.json();
      if (!updateResponse.ok) {
        throw new Error(updateResult.error || "Profil gagal diperbarui.");
      }

      if (avatarFile && avatarUrl.startsWith("/api/uploads/avatars/")) {
        const deleteResponse = await fetch("/api/uploads", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: avatarUrl }),
        });
        if (!deleteResponse.ok) {
          setError("Profil diperbarui, tetapi foto profil lama gagal dibersihkan.");
        }
      }

      setAvatarUrl(nextAvatarUrl);
      setAvatarFile(null);
      setPreviewUrl("");
      setMessage("Profil berhasil diperbarui.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Profil gagal diperbarui.");
    } finally {
      setIsSaving(false);
    }
  }

  const displayedAvatar = previewUrl || avatarUrl;
  const initials = (form.fullName.trim() || email || "?").slice(0, 1).toUpperCase();

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm sm:p-8"
    >
      <div className="flex flex-col gap-5 border-b border-[#E5E7EB] pb-7 sm:flex-row sm:items-center">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E0F2FE] text-2xl font-bold text-[#0369A1]">
          {displayedAvatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={displayedAvatar} alt="Foto profil" className="h-full w-full object-cover" />
          ) : (
            initials
          )}
        </div>
        <div>
          <label
            htmlFor="avatar"
            className="inline-flex cursor-pointer rounded-lg border border-[#D1D5DC] px-4 py-2.5 text-sm font-semibold text-[#344054] transition hover:bg-[#F9FAFB]"
          >
            Ganti foto profil
          </label>
          <input
            id="avatar"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={selectAvatar}
            className="sr-only"
          />
          <p className="mt-2 text-xs text-[#6A7282]">JPG, PNG, atau WebP. Maksimal 2 MB.</p>
        </div>
      </div>

      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-medium text-[#344054]" htmlFor="fullName">
          Nama lengkap
          <input
            id="fullName"
            name="fullName"
            autoComplete="name"
            required
            maxLength={80}
            value={form.fullName}
            onChange={updateField}
            className={INPUT_CLASS}
          />
        </label>

        <label className="text-sm font-medium text-[#344054]" htmlFor="email">
          Email
          <input
            id="email"
            type="email"
            value={email}
            readOnly
            className={`${INPUT_CLASS} cursor-not-allowed bg-[#F9FAFB] text-[#6A7282]`}
          />
          <span className="mt-1 block text-xs font-normal text-[#6A7282]">
            Email dikelola melalui pengaturan autentikasi akun.
          </span>
        </label>

        <label className="text-sm font-medium text-[#344054]" htmlFor="phone">
          Nomor telepon
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={20}
            value={form.phone}
            onChange={updateField}
            placeholder="Contoh: 081234567890"
            className={INPUT_CLASS}
          />
        </label>

        <label className="text-sm font-medium text-[#344054]" htmlFor="city">
          Kota / Kabupaten
          <input
            id="city"
            name="city"
            autoComplete="address-level2"
            maxLength={100}
            value={form.city}
            onChange={updateField}
            className={INPUT_CLASS}
          />
        </label>

        <label className="text-sm font-medium text-[#344054] sm:col-span-2" htmlFor="address">
          Alamat
          <textarea
            id="address"
            name="address"
            autoComplete="street-address"
            rows={3}
            maxLength={500}
            value={form.address}
            onChange={updateField}
            className={`${INPUT_CLASS} resize-y`}
          />
        </label>

        <label className="text-sm font-medium text-[#344054] sm:col-span-2" htmlFor="bio">
          Tentang saya
          <textarea
            id="bio"
            name="bio"
            rows={3}
            maxLength={300}
            value={form.bio}
            onChange={updateField}
            placeholder="Ceritakan sedikit tentang diri Anda."
            className={`${INPUT_CLASS} resize-y`}
          />
        </label>
      </div>

      <dl className="mt-7 border-t border-[#E5E7EB] pt-5">
        <dt className="text-xs font-semibold uppercase tracking-wide text-[#6A7282]">Akun dibuat</dt>
        <dd className="mt-1 text-sm font-medium text-[#101828]">{formatCreatedAt(createdAt)}</dd>
      </dl>

      {error && (
        <p role="alert" className="mt-5 rounded-lg bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="mt-5 rounded-lg bg-[#F0FDF4] px-4 py-3 text-sm text-[#166534]">
          {message}
        </p>
      )}

      <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          href="/dashboard"
          className="rounded-lg border border-[#D1D5DC] px-5 py-3 text-sm font-semibold text-[#344054] transition hover:bg-[#F9FAFB]"
        >
          Kembali ke Dashboard
        </Link>
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-lg bg-[#0092B8] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#007ea3] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? "Menyimpan..." : "Simpan perubahan"}
        </button>
      </div>
    </form>
  );
}
