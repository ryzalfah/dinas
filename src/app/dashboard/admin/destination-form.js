"use client";

import Link from "next/link";
import Image from "next/image";
import { useActionState, useState } from "react";
import { VEHICLE_OPTIONS } from "../../../lib/destination-pricing";
import { saveDestination } from "./actions";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const FIELD_CLASS =
  "mt-1 w-full rounded-lg border border-[#D1D5DC] bg-white px-3 py-2.5 text-sm text-[#101828] outline-none focus:border-[#0092B8]";
const LABEL_CLASS = "block text-sm font-medium text-[#344054]";

function getSavedVehiclePrice(destination, vehicle) {
  const savedPrice = destination?.vehicle_prices?.find((item) => item.value === vehicle.value)?.price;
  return Number.isSafeInteger(savedPrice) && savedPrice >= 0
    ? savedPrice
    : vehicle.defaultPrice;
}

async function readUploadResponse(response) {
  const responseText = await response.text();
  let result;
  try {
    result = JSON.parse(responseText);
  } catch {
    throw new Error(
      `Server tidak mengembalikan respons unggahan yang valid (HTTP ${response.status}). Periksa log aplikasi dan batas unggahan hosting.`
    );
  }
  if (!result || typeof result !== "object" || Array.isArray(result)) {
    throw new Error(
      `Server tidak mengembalikan respons unggahan yang valid (HTTP ${response.status}).`
    );
  }
  return result;
}

export default function DestinationForm({ destination = null }) {
  const [state, formAction, isPending] = useActionState(saveDestination, {});
  const [imageUrls, setImageUrls] = useState(
    destination?.image_urls?.length
      ? destination.image_urls
      : destination?.image_url
        ? [destination.image_url]
        : []
  );
  const [uploadError, setUploadError] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const isEditing = Boolean(destination);

  async function handleImageChange(event) {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    setUploadError("");

    if (imageUrls.length + files.length > 20) {
      setUploadError("Maksimal 20 foto untuk setiap destinasi.");
      event.target.value = "";
      return;
    }

    const invalidType = files.find((file) => !ALLOWED_IMAGE_TYPES.includes(file.type));
    if (invalidType) {
      setUploadError("Semua foto harus berformat JPEG, PNG, atau WebP.");
      event.target.value = "";
      return;
    }

    const oversizedFile = files.find((file) => file.size > MAX_IMAGE_SIZE);
    if (oversizedFile) {
      setUploadError("Ukuran setiap foto maksimal 5 MB.");
      event.target.value = "";
      return;
    }

    setIsUploading(true);
    const uploadedUrls = [];
    try {
      const newImageUrls = [];
      for (const file of files) {
        const uploadForm = new FormData();
        uploadForm.set("kind", "destination");
        uploadForm.set("file", file);
        const response = await fetch("/api/uploads", {
          method: "POST",
          body: uploadForm,
        });
        const result = await readUploadResponse(response);
        if (!response.ok) {
          throw new Error(
            `Foto "${file.name}" gagal diunggah: ${result.error || `Kesalahan server (HTTP ${response.status}).`}`
          );
        }
        if (typeof result.url !== "string") {
          throw new Error(`Foto "${file.name}" gagal diunggah: server tidak memberikan alamat foto.`);
        }
        uploadedUrls.push(result.url);
        newImageUrls.push(result.url);
      }

      setImageUrls((currentUrls) => [...currentUrls, ...newImageUrls]);
    } catch (error) {
      let message = error instanceof Error ? error.message : "Gambar gagal diunggah.";
      for (const url of uploadedUrls) {
        const response = await fetch("/api/uploads", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
        });
        if (!response.ok) {
          const result = await response.json().catch(() => ({}));
          message += ` File unggahan parsial juga gagal dibersihkan: ${result.error || "Kesalahan server."}`;
        }
      }
      setUploadError(message);
      event.target.value = "";
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <form action={formAction} className="space-y-5 rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm sm:p-7">
      {destination && <input type="hidden" name="id" value={destination.id} />}
      <input type="hidden" name="image_urls" value={JSON.stringify(imageUrls)} />

      <div>
        <h2 className="text-xl font-bold text-[#101828]">
          {isEditing ? "Edit destinasi" : "Tambah destinasi"}
        </h2>
        <p className="mt-1 text-sm text-[#667085]">
          Isi detail wisata yang akan ditampilkan di data destinasi.
        </p>
      </div>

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

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={LABEL_CLASS}>
          Nama destinasi *
          <input className={FIELD_CLASS} name="name" required maxLength={150} defaultValue={destination?.name ?? ""} />
        </label>
        <label className={LABEL_CLASS}>
          Slug URL *
          <input
            className={FIELD_CLASS}
            name="slug"
            required
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            title="Gunakan huruf kecil, angka, dan tanda hubung."
            maxLength={160}
            defaultValue={destination?.slug ?? ""}
          />
        </label>
        <label className={LABEL_CLASS}>
          Kategori *
          <select className={FIELD_CLASS} name="category" required defaultValue={destination?.category ?? "Pegunungan & Air"}>
            <option value="Pegunungan & Air">Pegunungan &amp; Air</option>
            <option value="Pesisir & Mangrove">Pesisir &amp; Mangrove</option>
          </select>
        </label>
        <div className={LABEL_CLASS}>
          Foto galeri destinasi
          <input
            className={FIELD_CLASS}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
            disabled={isUploading || isPending}
          />
          <p className="mt-1 text-xs font-normal text-[#667085]">
            Pilih beberapa foto sekaligus. JPEG, PNG, atau WebP; maksimal 5 MB per foto dan 20 foto per destinasi.
          </p>
          {isUploading && <p role="status" className="mt-2 text-sm text-[#007595]">Mengunggah gambar...</p>}
          {uploadError && <p role="alert" className="mt-2 text-sm text-[#B42318]">{uploadError}</p>}
          {imageUrls.length > 0 && (
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {imageUrls.map((url, index) => (
                <li key={`${url}-${index}`} className="relative h-28 overflow-hidden rounded-lg border border-[#E5E7EB]">
                  <Image
                    src={url}
                    alt={`Foto ${index + 1} destinasi`}
                    fill
                    sizes="(max-width: 640px) 50vw, 33vw"
                    className="object-cover"
                  />
                  {index === 0 && (
                    <span className="absolute left-2 top-2 rounded bg-[#003178]/90 px-2 py-1 text-[10px] font-semibold text-white">
                      Foto sampul
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setImageUrls((currentUrls) => currentUrls.filter((_, itemIndex) => itemIndex !== index));
                      setUploadError("");
                    }}
                    className="absolute right-2 top-2 rounded bg-white/95 px-2 py-1 text-xs font-medium text-[#B42318] hover:bg-white"
                    aria-label={`Hapus foto ${index + 1}`}
                  >
                    Hapus
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <label className={`${LABEL_CLASS} sm:col-span-2`}>
          Alamat *
          <input className={FIELD_CLASS} name="address" required maxLength={500} defaultValue={destination?.address ?? ""} />
        </label>
        <label className={`${LABEL_CLASS} sm:col-span-2`}>
          Deskripsi
          <textarea className={FIELD_CLASS} name="description" rows={4} maxLength={5000} defaultValue={destination?.description ?? ""} />
        </label>
        <label className={`${LABEL_CLASS} sm:col-span-2`}>
          Payload QRIS statis GoPay Merchant
          <textarea
            className={`${FIELD_CLASS} font-mono`}
            name="qris_static_payload"
            rows={4}
            maxLength={2000}
            spellCheck={false}
            autoComplete="off"
            defaultValue={destination?.qris_static_payload ?? ""}
            placeholder="Tempel teks payload QRIS statis untuk destinasi ini"
          />
          <span className="mt-1 block text-xs font-normal text-[#667085]">
            Masukkan payload teks QRIS statis milik merchant penerima dana untuk destinasi ini, bukan gambar atau URL. Payload disimpan privat dan diubah menjadi QR nominal dinamis saat checkout. Kosongkan jika QRIS ini tidak digunakan.
          </span>
        </label>
        <label className={LABEL_CLASS}>
          Harga tiket dewasa (Rp) *
          <input className={FIELD_CLASS} name="ticket_price_adult" type="number" min="0" step="1" required defaultValue={destination?.ticket_price_adult ?? 0} />
        </label>
        <label className={LABEL_CLASS}>
          Harga tiket anak (Rp) *
          <input className={FIELD_CLASS} name="ticket_price_child" type="number" min="0" step="1" required defaultValue={destination?.ticket_price_child ?? 0} />
        </label>
        <div className="sm:col-span-2">
          <h3 className="text-sm font-semibold text-[#344054]">Harga parkir kendaraan (Rp)</h3>
          <p className="mt-1 text-xs text-[#667085]">
            Biaya kendaraan ditambahkan ke total pemesanan. Pengunjung juga bisa memilih tidak membawa kendaraan.
          </p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {VEHICLE_OPTIONS.map((vehicle) => (
              <label key={vehicle.value} className={LABEL_CLASS}>
                {vehicle.label}
                <input
                  className={FIELD_CLASS}
                  name={`vehicle_price_${vehicle.value}`}
                  type="number"
                  min="0"
                  step="1"
                  required
                  defaultValue={getSavedVehiclePrice(destination, vehicle)}
                />
              </label>
            ))}
          </div>
        </div>
        <label className={LABEL_CLASS}>
          Telepon kontak
          <input className={FIELD_CLASS} name="contact_phone" type="tel" maxLength={40} defaultValue={destination?.contact_phone ?? ""} />
        </label>
        <label className={LABEL_CLASS}>
          Email kontak
          <input className={FIELD_CLASS} name="contact_email" type="email" maxLength={254} defaultValue={destination?.contact_email ?? ""} />
        </label>
        <label className={LABEL_CLASS}>
          Facebook destinasi (opsional)
          <input className={FIELD_CLASS} name="facebook_url" type="url" maxLength={500} placeholder="https://www.facebook.com/akun-destinasi" defaultValue={destination?.facebook_url ?? ""} />
        </label>
        <label className={LABEL_CLASS}>
          Instagram destinasi (opsional)
          <input className={FIELD_CLASS} name="instagram_url" type="url" maxLength={500} placeholder="https://www.instagram.com/akun-destinasi/" defaultValue={destination?.instagram_url ?? ""} />
        </label>
        <label className={LABEL_CLASS}>
          TikTok destinasi (opsional)
          <input className={FIELD_CLASS} name="tiktok_url" type="url" maxLength={500} placeholder="https://www.tiktok.com/@akun-destinasi" defaultValue={destination?.tiktok_url ?? ""} />
        </label>
        <label className={`${LABEL_CLASS} sm:col-span-2`}>
          Jam operasional
          <input className={FIELD_CLASS} name="opening_hours" maxLength={200} defaultValue={destination?.opening_hours ?? ""} />
        </label>
        <label className={`${LABEL_CLASS} sm:col-span-2`}>
          Fasilitas (satu fasilitas per baris)
          <textarea
            className={FIELD_CLASS}
            name="facilities"
            rows={4}
            maxLength={3000}
            defaultValue={destination?.facilities?.join("\n") ?? ""}
          />
        </label>
        <label className="flex items-center gap-2 text-sm font-medium text-[#344054] sm:col-span-2">
          <input type="checkbox" name="is_active" defaultChecked={destination?.is_active ?? true} className="h-4 w-4 accent-[#0092B8]" />
          Tampilkan destinasi sebagai aktif
        </label>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isPending || isUploading}
          className="rounded-lg bg-[#0092B8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#007ea3] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isUploading ? "Menunggu unggahan..." : isPending ? "Menyimpan..." : isEditing ? "Simpan perubahan" : "Tambah destinasi"}
        </button>
        {isEditing && (
          <Link href="/dashboard/admin/destinasi" className="rounded-lg border border-[#D0D5DD] px-5 py-2.5 text-sm font-semibold text-[#344054] hover:bg-[#F9FAFB]">
            Batal
          </Link>
        )}
      </div>
    </form>
  );
}
