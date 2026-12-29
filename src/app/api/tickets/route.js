import { randomBytes, randomInt, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getVehiclePrices } from "../../../lib/destination-pricing";
import {
  createStaticGoPayPayment,
  getGoPayPaymentMode,
} from "../../../lib/payments/gopay";
import { createSupabaseAdminClient, isSupabaseAdminConfigured } from "../../../lib/supabase/admin";
import { createClient } from "../../../lib/supabase/server";

export const runtime = "nodejs";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const PHONE_PATTERN = /^[0-9+\s()-]{9,24}$/;

function isValidVisitDate(value) {
  if (typeof value !== "string" || !DATE_PATTERN.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return false;
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  return value >= today;
}

function validQuantity(value, minimum, maximum) {
  return Number.isSafeInteger(value) && value >= minimum && value <= maximum;
}

export async function POST(request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Silakan masuk untuk memesan tiket." }, { status: 401 });
  }
  if (!user.email) {
    return NextResponse.json({ error: "Akun Anda belum memiliki alamat email." }, { status: 400 });
  }
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Pemesanan belum aktif. Admin server perlu mengatur SUPABASE_SERVICE_ROLE_KEY." },
      { status: 503 }
    );
  }

  let input;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Data pemesanan tidak valid." }, { status: 400 });
  }

  const destinationId = typeof input?.destinationId === "string" ? input.destinationId : "";
  const name = typeof input?.name === "string" ? input.name.trim() : "";
  const phone = typeof input?.phone === "string" ? input.phone.trim() : "";
  const visitDate = input?.visitDate;
  const adults = input?.adults;
  const children = input?.children;
  const vehicleValue = typeof input?.vehicle === "string" ? input.vehicle : "";

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(destinationId)) {
    return NextResponse.json({ error: "Destinasi yang dipilih tidak valid." }, { status: 400 });
  }
  if (name.length < 2 || name.length > 120 || !PHONE_PATTERN.test(phone)) {
    return NextResponse.json({ error: "Nama atau nomor telepon tidak valid." }, { status: 400 });
  }
  if (!isValidVisitDate(visitDate)) {
    return NextResponse.json({ error: "Tanggal kunjungan tidak valid atau sudah lewat." }, { status: 400 });
  }
  if (
    !validQuantity(adults, 1, 10)
    || !validQuantity(children, 0, 10)
    || adults + children > 10
  ) {
    return NextResponse.json({ error: "Jumlah tiket minimal 1 dan maksimal 10 tiket per pesanan." }, { status: 400 });
  }

  const { data: destination, error: destinationError } = await supabase
    .from("destinations")
    .select("id, slug, name, ticket_price_adult, ticket_price_child, vehicle_prices")
    .eq("id", destinationId)
    .eq("is_active", true)
    .maybeSingle();

  if (destinationError) {
    console.error("Ticket destination lookup failed:", destinationError.message);
    return NextResponse.json({ error: "Destinasi gagal diverifikasi." }, { status: 500 });
  }
  if (!destination) {
    return NextResponse.json({ error: "Destinasi tidak tersedia." }, { status: 404 });
  }

  const vehicle = getVehiclePrices(destination.vehicle_prices)
    .find((option) => option.value === vehicleValue);
  if (!vehicle) {
    return NextResponse.json({ error: "Jenis kendaraan tidak valid." }, { status: 400 });
  }

  const adultUnitPrice = Number(destination.ticket_price_adult);
  const childUnitPrice = Number(destination.ticket_price_child);
  if (
    !Number.isSafeInteger(adultUnitPrice)
    || adultUnitPrice < 0
    || !Number.isSafeInteger(childUnitPrice)
    || childUnitPrice < 0
  ) {
    console.error("Destination has invalid ticket pricing:", destination.id);
    return NextResponse.json({ error: "Harga tiket destinasi tidak valid." }, { status: 500 });
  }

  const baseAmount = adultUnitPrice * adults + childUnitPrice * children + vehicle.price;
  if (!Number.isSafeInteger(baseAmount) || baseAmount <= 0) {
    return NextResponse.json({ error: "Total pembayaran harus lebih dari Rp 0." }, { status: 400 });
  }

  let paymentMode;
  try {
    paymentMode = getGoPayPaymentMode();
  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 503 }
    );
  }
  const staticMode = paymentMode === "static-notification";
  if (
    staticMode
    && (
      !process.env.GOPAY_STATIC_WEBHOOK_SECRET
      || process.env.GOPAY_STATIC_WEBHOOK_SECRET.length < 32
    )
  ) {
    return NextResponse.json(
      { error: "Secret webhook QRIS belum dikonfigurasi dengan aman." },
      { status: 503 }
    );
  }
  const adminClient = createSupabaseAdminClient();
  let destinationQrisPayload = null;
  if (staticMode) {
    const { data: paymentSettings, error: settingsError } = await adminClient
      .from("destination_payment_settings")
      .select("qris_static_payload")
      .eq("destination_id", destination.id)
      .maybeSingle();

    if (settingsError) {
      console.error("Destination QRIS settings lookup failed:", settingsError.message);
      return NextResponse.json({ error: "QRIS destinasi gagal dimuat." }, { status: 500 });
    }
    if (!paymentSettings?.qris_static_payload) {
      return NextResponse.json(
        { error: "QRIS GoPay untuk destinasi ini belum diatur oleh admin." },
        { status: 503 }
      );
    }
    destinationQrisPayload = paymentSettings.qris_static_payload;

    const now = new Date().toISOString();
    const { error: expireError } = await adminClient
      .from("ticket_orders")
      .update({ payment_status: "failed", updated_at: now })
      .eq("payment_status", "pending")
      .eq("provider_payment_type", "qris-gopay-static")
      .lte("payment_expires_at", now);
    if (expireError) {
      console.error("Expired static QRIS orders could not be updated:", expireError.message);
      return NextResponse.json({ error: "Pesanan QRIS gagal disiapkan." }, { status: 500 });
    }
  }

  let order;
  let totalAmount;
  let insertError;
  const insertAttempts = staticMode ? 10 : 1;
  for (let attempt = 0; attempt < insertAttempts; attempt += 1) {
    const uniqueCode = staticMode ? randomInt(100, 1000) : 0;
    totalAmount = baseAmount + uniqueCode;
    if (!Number.isSafeInteger(totalAmount)) {
      return NextResponse.json({ error: "Total pembayaran tidak valid." }, { status: 400 });
    }
    const paymentExpiresAt = staticMode
      ? new Date(Date.now() + 15 * 60 * 1000).toISOString()
      : null;
    const result = await adminClient
      .from("ticket_orders")
      .insert({
        order_id: `JB-${randomUUID()}`,
        ticket_code: randomBytes(32).toString("base64url"),
        user_id: user.id,
        destination_id: destination.id,
        destination_slug: destination.slug,
        destination_name: destination.name,
        buyer_name: name,
        buyer_email: user.email,
        buyer_phone: phone,
        visit_date: visitDate,
        adult_count: adults,
        child_count: children,
        vehicle_type: vehicle.value,
        vehicle_label: vehicle.label,
        adult_unit_price: adultUnitPrice,
        child_unit_price: childUnitPrice,
        vehicle_price: vehicle.price,
        total_amount: totalAmount,
        payment_status: "pending",
        ...(staticMode
          ? {
              provider_payment_type: "qris-gopay-static",
              payment_expires_at: paymentExpiresAt,
            }
          : {}),
      })
      .select("id, order_id")
      .single();

    order = result.data;
    insertError = result.error;
    if (order && !insertError) break;
    if (!staticMode || insertError?.code !== "23505") break;
  }

  if (insertError || !order) {
    console.error("Ticket order creation failed:", insertError?.message || "No order returned.");
    if (staticMode && insertError?.code === "23505") {
      return NextResponse.json(
        { error: "Nominal unik sedang penuh. Silakan coba buat pesanan lagi." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: "Pesanan tiket gagal disimpan." }, { status: 500 });
  }

  try {
    const payment = createStaticGoPayPayment(totalAmount, destinationQrisPayload);
    const qrValue = payment?.qrPayload;

    if (
      !payment
      || typeof qrValue !== "string"
      || !qrValue
    ) {
      console.error("GoPay QRIS returned an invalid payment response.");
      await adminClient
        .from("ticket_orders")
        .update({ payment_status: "failed" })
        .eq("id", order.id)
        .eq("payment_status", "pending");
      return NextResponse.json({ error: "Respons pembayaran GoPay tidak valid." }, { status: 502 });
    }

    const { error: updateError } = await adminClient
      .from("ticket_orders")
      .update({
        payment_deeplink_url: payment.paymentUrl,
        payment_url: qrValue,
        provider_transaction_id: payment.transactionId,
        provider_payment_type: "qris-gopay-static",
      })
      .eq("id", order.id);

    if (updateError) {
      console.error("Ticket payment URL could not be saved:", updateError.message);
      return NextResponse.json({ error: "Pembayaran dibuat tetapi gagal disiapkan. Hubungi admin." }, { status: 500 });
    }

    return NextResponse.json({
      orderId: order.order_id,
      paymentUrl: `/dashboard/riwayat`,
      totalAmount,
    });
  } catch (error) {
    const integrationNotConfigured = error?.code === "GOPAY_NOT_CONFIGURED";
    console.error("GoPay QRIS request failed:", error instanceof Error ? error.message : "Unknown error.");
    await adminClient
      .from("ticket_orders")
      .update({ payment_status: "failed" })
      .eq("id", order.id)
      .eq("payment_status", "pending");
    return NextResponse.json(
      {
        error: integrationNotConfigured
          ? error.message
          : "QRIS GoPay gagal dibuat. Silakan coba lagi.",
      },
      { status: integrationNotConfigured ? 503 : 502 }
    );
  }
}
