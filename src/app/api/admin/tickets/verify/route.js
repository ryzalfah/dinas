import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "../../../../../lib/auth";
import { query } from "../../../../../lib/mysql";
import { registerTicketVerification } from "../../../../../lib/ticket-service";
import { isAdminRole } from "../../../../../lib/user-roles";

export const runtime = "nodejs";

export async function POST(request) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    return NextResponse.json({ error: "Silakan masuk kembali." }, { status: 401 });
  }
  if (!isAdminRole(session.user.role)) {
    return NextResponse.json({ error: "Hanya admin yang dapat memverifikasi tiket." }, { status: 403 });
  }

  let input;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Kode tiket tidak valid." }, { status: 400 });
  }

  const ticketCode = typeof input?.code === "string" ? input.code.trim() : "";
  if (!/^[A-Za-z0-9_-]{40,50}$/.test(ticketCode)) {
    return NextResponse.json({ error: "Format kode tiket tidak valid." }, { status: 400 });
  }

  const [order] = await query(
    `SELECT id, order_id, destination_name, buyer_name,
            DATE_FORMAT(visit_date, '%Y-%m-%d') AS visit_date,
            adult_count, child_count, vehicle_label, total_amount, payment_status
     FROM ticket_orders
     WHERE ticket_code = ?
     LIMIT 1`,
    [ticketCode]
  );
  if (!order) {
    return NextResponse.json({ error: "Tiket tidak ditemukan atau kode tidak asli." }, { status: 404 });
  }

  const result = await registerTicketVerification(order.id, session.user.id);
  if (result.code === "not_paid") {
    return NextResponse.json({
      error: result.paymentStatus === "refunded"
        ? "Pembayaran tiket telah dikembalikan; tiket tidak berlaku."
        : "Pembayaran tiket belum terkonfirmasi; tiket belum berlaku.",
      paymentStatus: result.paymentStatus,
    }, { status: 409 });
  }
  if (result.code === "wrong_date") {
    return NextResponse.json({ error: `Tiket berlaku pada ${order.visit_date}, bukan tanggal hari ini.` }, { status: 409 });
  }
  if (result.code === "limit_reached") {
    return NextResponse.json({
      error: "Batas penggunaan tiket sudah tercapai. Tiket hanya dapat diverifikasi maksimal 2 kali.",
      verificationCount: 2,
    }, { status: 409 });
  }
  if (result.code === "not_found") {
    return NextResponse.json({ error: "Tiket tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({
    ticket: {
      orderId: order.order_id,
      destination: order.destination_name,
      buyer: order.buyer_name,
      visitDate: order.visit_date,
      adultCount: order.adult_count,
      childCount: order.child_count,
      vehicle: order.vehicle_label,
      totalAmount: order.total_amount,
      verificationCount: result.count,
    },
  });
}
