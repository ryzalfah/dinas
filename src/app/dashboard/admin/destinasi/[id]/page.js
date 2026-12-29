import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "../../../../../lib/supabase/server";
import { createSupabaseAdminClient, isSupabaseAdminConfigured } from "../../../../../lib/supabase/admin";
import DestinationForm from "../../destination-form";

export const dynamic = "force-dynamic";

export default async function EditDestinationPage({ params }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: destination, error } = await supabase
    .from("destinations")
    .select("id, slug, name, category, address, image_url, image_urls, description, ticket_price_adult, ticket_price_child, vehicle_prices, contact_phone, contact_email, facebook_url, instagram_url, tiktok_url, opening_hours, facilities, is_active")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <div role="alert" className="rounded-xl border border-[#FDA29B] bg-[#FEF3F2] p-4 text-sm text-[#B42318]">
        Data destinasi gagal dimuat: {error.message}
      </div>
    );
  }
  if (!destination) notFound();

  if (!isSupabaseAdminConfigured()) {
    return (
      <div role="alert" className="rounded-xl border border-[#FDA29B] bg-[#FEF3F2] p-4 text-sm text-[#B42318]">
        Pengaturan QRIS destinasi memerlukan SUPABASE_SERVICE_ROLE_KEY di server.
      </div>
    );
  }

  const adminClient = createSupabaseAdminClient();
  const { data: paymentSettings, error: paymentSettingsError } = await adminClient
    .from("destination_payment_settings")
    .select("qris_static_payload")
    .eq("destination_id", id)
    .maybeSingle();

  if (paymentSettingsError) {
    return (
      <div role="alert" className="rounded-xl border border-[#FDA29B] bg-[#FEF3F2] p-4 text-sm text-[#B42318]">
        Pengaturan QRIS gagal dimuat. Pastikan migrasi ticket-payments-admin-controls.sql sudah diterapkan.
      </div>
    );
  }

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
          qris_static_payload: paymentSettings?.qris_static_payload ?? "",
        }}
      />
    </div>
  );
}
