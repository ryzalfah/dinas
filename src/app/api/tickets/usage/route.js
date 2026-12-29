import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "../../../../lib/auth";
import { query } from "../../../../lib/mysql";
import { getTicketVerificationCounts } from "../../../../lib/ticket-service";

export const runtime = "nodejs";

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    return NextResponse.json({ error: "Silakan masuk untuk melihat penggunaan tiket." }, { status: 401 });
  }

  const orders = await query(
    `SELECT id
     FROM ticket_orders
     WHERE user_id = ? AND payment_status = 'paid'
     ORDER BY created_at DESC
     LIMIT 50`,
    [session.user.id]
  );

  if (orders.length === 0) {
    return NextResponse.json({ verificationCounts: {} }, {
      headers: { "Cache-Control": "private, no-store, max-age=0" },
    });
  }

  const counts = await getTicketVerificationCounts(orders.map((order) => order.id));

  return NextResponse.json({
    verificationCounts: Object.fromEntries(
      counts.map(({ ticket_order_id, verification_count }) => [
        ticket_order_id,
        Number(verification_count),
      ])
    ),
  }, {
    headers: { "Cache-Control": "private, no-store, max-age=0" },
  });
}
