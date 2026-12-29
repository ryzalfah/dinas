import { NextResponse } from "next/server";
import { createSupabaseAdminClient, isSupabaseAdminConfigured } from "../../../../lib/supabase/admin";
import { createClient } from "../../../../lib/supabase/server";

export const runtime = "nodejs";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Silakan masuk untuk melihat penggunaan tiket." }, { status: 401 });
  }
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Layanan tiket belum dikonfigurasi." }, { status: 503 });
  }

  const { data: orders, error: orderError } = await supabase
    .from("ticket_orders")
    .select("id")
    .eq("user_id", user.id)
    .eq("payment_status", "paid")
    .order("created_at", { ascending: false })
    .limit(50);

  if (orderError) {
    console.error("Ticket usage order lookup failed:", orderError.message);
    return NextResponse.json({ error: "Status penggunaan tiket gagal dimuat." }, { status: 500 });
  }

  if (!orders?.length) {
    return NextResponse.json({ verificationCounts: {} }, {
      headers: { "Cache-Control": "private, no-store, max-age=0" },
    });
  }

  const adminClient = createSupabaseAdminClient();
  const { data: counts, error: countError } = await adminClient.rpc(
    "get_ticket_verification_counts",
    { p_ticket_order_ids: orders.map((order) => order.id) }
  );

  if (countError) {
    console.error("Ticket usage count lookup failed:", countError.message);
    return NextResponse.json({ error: "Status penggunaan tiket gagal dimuat." }, { status: 500 });
  }

  return NextResponse.json({
    verificationCounts: Object.fromEntries(
      (counts ?? []).map(({ ticket_order_id, verification_count }) => [
        ticket_order_id,
        Number(verification_count),
      ])
    ),
  }, {
    headers: { "Cache-Control": "private, no-store, max-age=0" },
  });
}
