import { createClient } from "../../../lib/supabase/server";
import { createSupabaseAdminClient } from "../../../lib/supabase/admin";
import { requireAuthenticatedUser } from "../../../lib/supabase/require-user";
import TicketHistoryClient from "./ticket-history-client";

export const dynamic = "force-dynamic";

export default async function TicketHistoryPage() {
  const user = await requireAuthenticatedUser("/dashboard/riwayat");
  const supabase = await createClient();
  const orderColumns = "id, order_id, ticket_code, destination_name, destination_slug, buyer_name, visit_date, adult_count, child_count, vehicle_label, total_amount, payment_status, payment_url, payment_deeplink_url, provider_payment_type";
  const { data: orders, error } = await supabase
    .from("ticket_orders")
    .select(
      process.env.GOPAY_PAYMENT_MODE === "static-notification"
        ? `${orderColumns}, payment_expires_at, created_at`
        : `${orderColumns}, created_at`
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  let verificationCounts = {};
  let verificationError = "";
  if (!error && orders?.length) {
    try {
      const adminClient = createSupabaseAdminClient();
      const { data: counts, error: countError } = await adminClient.rpc(
        "get_ticket_verification_counts",
        { p_ticket_order_ids: orders.map((order) => order.id) }
      );
      if (countError) {
        verificationError = `Status penggunaan tiket gagal dimuat: ${countError.message}`;
      } else {
        verificationCounts = Object.fromEntries(
          (counts ?? []).map(({ ticket_order_id, verification_count }) => [
            ticket_order_id,
            Number(verification_count),
          ])
        );
      }
    } catch (caughtError) {
      verificationError = caughtError instanceof Error
        ? `Status penggunaan tiket gagal dimuat: ${caughtError.message}`
        : "Status penggunaan tiket gagal dimuat.";
    }
  }

  return (
    <TicketHistoryClient
      orders={orders ?? []}
      verificationCounts={verificationCounts}
      loadError={error ? `Riwayat tiket gagal dimuat: ${error.message}` : ""}
      usageLoadError={verificationError}
    />
  );
}
