import Link from "next/link";
import { notFound } from "next/navigation";
import { query } from "../../../../../lib/mysql";
import DestinationForm from "../../destination-form";

export const dynamic = "force-dynamic";

export default async function EditDestinationPage({ params }) {
  const { id } = await params;
  let destination;
  let paymentSettings;
  try {
    const destinations = await query(
      `SELECT id, slug, name, category, address, image_url, image_urls,
              description, ticket_price_adult, ticket_price_child,
              vehicle_prices, contact_phone, contact_email, facebook_url,
              instagram_url, tiktok_url, opening_hours, facilities, is_active
       FROM destinations
       WHERE id = ?
       LIMIT 1`,
      [id]
    );
    destination = destinations[0];
    if (destination) {
      const settings = await query(
        "SELECT qris_static_payload FROM destination_payment_settings WHERE destination_id = ? LIMIT 1",
        [id]
      );
      paymentSettings = settings[0];
    }
  } catch (error) {
    return (
      <div role="alert" className="rounded-xl border border-[#FDA29B] bg-[#FEF3F2] p-4 text-sm text-[#B42318]">
        Data destinasi gagal dimuat: {error instanceof Error ? error.message : "Kesalahan database."}
      </div>
    );
  }
  if (!destination) notFound();

  return (
    <div>
      <Link href="/dashboard/admin/destinasi" className="text-sm font-semibold text-[#007595] hover:underline">
        ← Kembali ke daftar destinasi
      </Link>
      <div className="mb-6 mt-5">
        <h1 className="text-3xl font-bold text-[#101828]">Edit destinasi</h1>
        <p className="mt-2 text-sm text-[#667085]">Perbarui informasi {destination.name}.</p>
      </div>
      <DestinationForm
        key={destination.id}
        destination={{
          ...destination,
          image_urls: parseJson(destination.image_urls, []),
          vehicle_prices: parseJson(destination.vehicle_prices, []),
          facilities: parseJson(destination.facilities, []),
          qris_static_payload: paymentSettings?.qris_static_payload ?? "",
        }}
      />
    </div>
  );
}

function parseJson(value, fallback) {
  if (typeof value !== "string") return value ?? fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}
