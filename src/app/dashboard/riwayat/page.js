import { requireAuthenticatedUser } from "../../../lib/require-user";
import { query } from "../../../lib/mysql";
import { getTicketVerificationCounts } from "../../../lib/ticket-service";
import TicketHistoryClient from "./ticket-history-client";

export const dynamic = "force-dynamic";

export default async function TicketHistoryPage() {
  const user = await requireAuthenticatedUser("/dashboard/riwayat");
  const orders = await query(
    `SELECT id, order_id, ticket_code, destination_name, destination_slug,
            buyer_name, DATE_FORMAT(visit_date, '%Y-%m-%d') AS visit_date,
            adult_count, child_count, vehicle_label, total_amount, payment_status,
            payment_url, payment_deeplink_url, provider_payment_type,
            payment_expires_at, created_at
     FROM ticket_orders
     WHERE user_id = ?
     ORDER BY created_at DESC
     LIMIT 50`,
    [user.id]
  );
  const counts = await getTicketVerificationCounts(orders.map((order) => order.id));
  const verificationCounts = Object.fromEntries(
    counts.map(({ ticket_order_id, verification_count }) => [
      ticket_order_id,
      Number(verification_count),
    ])
  );

  return (
    <TicketHistoryClient
      orders={orders}
      verificationCounts={verificationCounts}
      loadError=""
      usageLoadError=""
    />
  );
}
