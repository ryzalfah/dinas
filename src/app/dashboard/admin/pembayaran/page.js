import { createClient } from "../../../../lib/supabase/server";
import { requireAdminUser } from "../../../../lib/supabase/require-admin";
import AdminPaymentManager from "../payment-manager";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  await requireAdminUser("/dashboard/admin/pembayaran");
  const supabase = await createClient();
  const { data: orders, error } = await supabase
    .from("ticket_orders")
    .select(
      "id, order_id, destination_name, buyer_name, visit_date, total_amount, payment_status, provider_payment_type, payment_expires_at, created_at, manual_payment_confirmed_at, manual_payment_confirmation_note, manual_payment_reference"
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    return (
      <div role="alert" className="rounded-xl border border-[#FDA29B] bg-[#FEF3F2] p-4 text-sm text-[#B42318]">
        Daftar pembayaran gagal dimuat: {error.message}. Pastikan skema pembayaran admin sudah diterapkan.
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <p className="text-sm font-semibold text-[#007595]">Pengelolaan</p>
        <h1 className="mt-2 text-3xl font-bold text-[#101828]">Konfirmasi pembayaran</h1>
        <p className="mt-2 max-w-3xl text-sm text-[#667085]">
          Periksa mutasi GoPay Merchant sebelum mengonfirmasi. Order pending dan failed dapat dikonfirmasi setelah dana benar-benar diterima. Alasan konfirmasi wajib dicatat.
        </p>
      </div>
      <AdminPaymentManager orders={orders ?? []} />
    </div>
  );
}
