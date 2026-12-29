import { NextResponse } from "next/server";
import { createSupabaseAdminClient, isSupabaseAdminConfigured } from "../../../../../lib/supabase/admin";
import { createClient } from "../../../../../lib/supabase/server";

export const runtime = "nodejs";

export async function GET(request, { params }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Silakan masuk untuk melihat status tiket." }, { status: 401 });
  }
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Layanan pesanan belum dikonfigurasi." }, { status: 503 });
  }

  const adminClient = createSupabaseAdminClient();
  const paymentColumns = "id, order_id, total_amount, payment_status, provider_transaction_id, provider_payment_type";
  const { data: order, error: orderError } = await adminClient
    .from("ticket_orders")
    .select(
      process.env.GOPAY_PAYMENT_MODE === "static-notification"
        ? `${paymentColumns}, payment_expires_at`
        : paymentColumns
    )
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (orderError) {
    console.error("Ticket status lookup failed:", orderError.message);
    return NextResponse.json({ error: "Status tiket gagal dimuat." }, { status: 500 });
  }
  if (!order) {
    return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
  }

  let paymentStatus = order.payment_status;
  if (
    paymentStatus === "pending"
    && order.provider_payment_type === "qris-gopay-static"
    && order.payment_expires_at
    && new Date(order.payment_expires_at).getTime() <= Date.now()
  ) {
    const updatedAt = new Date().toISOString();
    const { data: expiredOrder, error: updateError } = await adminClient
      .from("ticket_orders")
      .update({ payment_status: "failed", updated_at: updatedAt })
      .eq("id", order.id)
      .eq("payment_status", "pending")
      .eq("provider_payment_type", "qris-gopay-static")
      .select("payment_status")
      .maybeSingle();
    if (updateError) {
      console.error("Expired static QRIS order could not be updated:", updateError.message);
      return NextResponse.json({ error: "Status pembayaran gagal disimpan." }, { status: 500 });
    }
    if (expiredOrder) {
      paymentStatus = expiredOrder.payment_status;
    } else {
      const { data: latestOrder, error: latestOrderError } = await adminClient
        .from("ticket_orders")
        .select("payment_status")
        .eq("id", order.id)
        .maybeSingle();
      if (latestOrderError || !latestOrder) {
        console.error("Expired static QRIS order status could not be reloaded:", latestOrderError?.message || "Order not found.");
        return NextResponse.json({ error: "Status pembayaran gagal dimuat." }, { status: 500 });
      }
      paymentStatus = latestOrder.payment_status;
    }
  }

  return NextResponse.json({ paymentStatus });
}
