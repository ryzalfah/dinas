import { NextResponse } from "next/server";
import { isAdminRole } from "../../../../../lib/user-roles";
import { createSupabaseAdminClient, isSupabaseAdminConfigured } from "../../../../../lib/supabase/admin";
import { createClient } from "../../../../../lib/supabase/server";

export const runtime = "nodejs";

function getJakartaDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export async function POST(request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Silakan masuk kembali." }, { status: 401 });
  }
  if (!isAdminRole(user.app_metadata?.role)) {
    return NextResponse.json({ error: "Hanya admin yang dapat memverifikasi tiket." }, { status: 403 });
  }
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Layanan tiket belum dikonfigurasi." }, { status: 503 });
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

  const adminClient = createSupabaseAdminClient();
  const { data: order, error: orderError } = await adminClient
    .from("ticket_orders")
    .select("id, order_id, ticket_code, destination_name, buyer_name, visit_date, adult_count, child_count, vehicle_label, total_amount, payment_status")
    .eq("ticket_code", ticketCode)
    .maybeSingle();

  if (orderError) {
    console.error("Ticket verification lookup failed:", orderError.message);
    return NextResponse.json({ error: "Data tiket gagal dimuat." }, { status: 500 });
  }
  if (!order) {
    return NextResponse.json({ error: "Tiket tidak ditemukan atau kode tidak asli." }, { status: 404 });
  }
  if (order.payment_status !== "paid") {
    return NextResponse.json({
      error: order.payment_status === "refunded"
        ? "Pembayaran tiket telah dikembalikan; tiket tidak berlaku."
        : "Pembayaran tiket belum terkonfirmasi; tiket belum berlaku.",
      paymentStatus: order.payment_status,
    }, { status: 409 });
  }
  if (order.visit_date !== getJakartaDate()) {
    return NextResponse.json({
      error: `Tiket berlaku pada ${order.visit_date}, bukan tanggal hari ini.`,
    }, { status: 409 });
  }

  const { data: verificationCount, error: verificationError } = await adminClient
    .rpc("register_ticket_verification", {
      p_ticket_order_id: order.id,
      p_verified_by: user.id,
    });

  if (verificationError) {
    console.error("Ticket verification registration failed:", verificationError.message);
    return NextResponse.json({ error: "Verifikasi gagal dicatat. Pastikan migrasi batas penggunaan tiket sudah diterapkan." }, { status: 500 });
  }
  if (verificationCount === -1) {
    return NextResponse.json({
      error: "Batas penggunaan tiket sudah tercapai. Tiket hanya dapat diverifikasi maksimal 2 kali.",
      verificationCount: 2,
    }, { status: 409 });
  }
  if (verificationCount === -2) {
    return NextResponse.json({ error: "Pembayaran tiket tidak lagi berstatus lunas; tiket tidak berlaku." }, { status: 409 });
  }
  if (verificationCount === -3) {
    return NextResponse.json({
      error: `Tiket berlaku pada ${order.visit_date}, bukan tanggal hari ini.`,
    }, { status: 409 });
  }
  if (!Number.isInteger(verificationCount) || verificationCount < 1 || verificationCount > 2) {
    console.error("Ticket verification registration returned an unexpected count:", verificationCount);
    return NextResponse.json({ error: "Verifikasi tiket menghasilkan status yang tidak valid." }, { status: 500 });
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
      verificationCount,
    },
  });
}
