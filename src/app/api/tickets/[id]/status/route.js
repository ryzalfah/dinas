import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "../../../../../lib/auth";
import { query } from "../../../../../lib/mysql";
import { expireStaticQrisOrders } from "../../../../../lib/ticket-service";

export const runtime = "nodejs";

export async function GET(request, { params }) {
  const { id } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Silakan masuk untuk melihat status tiket." }, { status: 401 });
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
  }

  let [order] = await query(
    `SELECT id, order_id, total_amount, payment_status, provider_transaction_id,
            provider_payment_type, payment_expires_at
     FROM ticket_orders
     WHERE id = ? AND user_id = ?
     LIMIT 1`,
    [id, session.user.id]
  );
  if (!order) {
    return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
  }

  if (order.provider_payment_type === "qris-gopay-static") {
    await expireStaticQrisOrders();
    [order] = await query(
      `SELECT payment_status
       FROM ticket_orders
       WHERE id = ? AND user_id = ?
       LIMIT 1`,
      [id, session.user.id]
    );
    if (!order) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }
  }

  return NextResponse.json({ paymentStatus: order.payment_status });
}
