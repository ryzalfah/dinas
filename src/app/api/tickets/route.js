import { randomBytes, randomInt, randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "../../../lib/auth";
import { getVehiclePrices } from "../../../lib/destination-pricing";
import {
  createStaticGoPayPayment,
  getGoPayPaymentMode,
} from "../../../lib/payments/gopay";
import { isMysqlConfigured, query } from "../../../lib/mysql";
import { expireStaticQrisOrders } from "../../../lib/ticket-service";

export const runtime = "nodejs";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const PHONE_PATTERN = /^[0-9+\s()-]{9,24}$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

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
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Silakan masuk untuk memesan tiket." }, { status: 401 });
  }
  if (!session.user.email) {
    return NextResponse.json({ error: "Akun Anda belum memiliki alamat email." }, { status: 400 });
  }
  if (!isMysqlConfigured()) {
    return NextResponse.json({ error: "Layanan pesanan belum dikonfigurasi." }, { status: 503 });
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

  if (!UUID_PATTERN.test(destinationId)) {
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

  const [destination] = await query(
    `SELECT id, slug, name, ticket_price_adult, ticket_price_child,
            vehicle_prices
     FROM destinations
     WHERE id = ? AND is_active = TRUE
     LIMIT 1`,
    [destinationId]
  );
  if (!destination) {
    return NextResponse.json({ error: "Destinasi tidak tersedia." }, { status: 404 });
  }

  const vehiclePrices = typeof destination.vehicle_prices === "string"
    ? JSON.parse(destination.vehicle_prices)
    : destination.vehicle_prices;
  const vehicle = getVehiclePrices(vehiclePrices)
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
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
  if (
    paymentMode !== "static-notification"
    || !process.env.GOPAY_STATIC_WEBHOOK_SECRET
    || process.env.GOPAY_STATIC_WEBHOOK_SECRET.length < 32
  ) {
    return NextResponse.json({ error: "Secret webhook QRIS belum dikonfigurasi dengan aman." }, { status: 503 });
  }

  const [paymentSettings] = await query(
    "SELECT qris_static_payload FROM destination_payment_settings WHERE destination_id = ? LIMIT 1",
    [destination.id]
  );
  if (!paymentSettings?.qris_static_payload) {
    return NextResponse.json(
      { error: "QRIS GoPay untuk destinasi ini belum diatur oleh admin." },
      { status: 503 }
    );
  }

  await expireStaticQrisOrders();

  let order;
  let totalAmount;
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const uniqueCode = randomInt(100, 1000);
    totalAmount = baseAmount + uniqueCode;
    if (!Number.isSafeInteger(totalAmount)) {
      return NextResponse.json({ error: "Total pembayaran tidak valid." }, { status: 400 });
    }

    try {
      const orderId = randomUUID();
      const publicOrderId = `JB-${randomUUID()}`;
      await query(
        `INSERT INTO ticket_orders (
           id, order_id, ticket_code, user_id, destination_id,
           destination_slug, destination_name, buyer_name, buyer_email,
           buyer_phone, visit_date, adult_count, child_count, vehicle_type,
           vehicle_label, adult_unit_price, child_unit_price, vehicle_price,
           total_amount, payment_status, provider_payment_type, payment_expires_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
                   'pending', 'qris-gopay-static', ?)`,
        [
          orderId,
          publicOrderId,
          randomBytes(32).toString("base64url"),
          session.user.id,
          destination.id,
          destination.slug,
          destination.name,
          name,
          session.user.email,
          phone,
          visitDate,
          adults,
          children,
          vehicle.value,
          vehicle.label,
          adultUnitPrice,
          childUnitPrice,
          vehicle.price,
          totalAmount,
          new Date(Date.now() + 15 * 60 * 1000),
        ]
      );
      order = { id: orderId, orderId: publicOrderId };
      break;
    } catch (error) {
      if (error?.code === "ER_DUP_ENTRY" && attempt < 9) continue;
      if (error?.code === "ER_DUP_ENTRY") {
        return NextResponse.json(
          { error: "Nominal unik sedang penuh. Silakan coba buat pesanan lagi." },
          { status: 409 }
        );
      }
      throw error;
    }
  }

  try {
    const payment = createStaticGoPayPayment(totalAmount, paymentSettings.qris_static_payload);
    if (typeof payment?.qrPayload !== "string" || !payment.qrPayload) {
      throw new Error("Respons pembayaran GoPay tidak valid.");
    }

    const updateResult = await query(
      `UPDATE ticket_orders
       SET payment_deeplink_url = ?,
           payment_url = ?,
           provider_transaction_id = ?,
           updated_at = UTC_TIMESTAMP(3)
       WHERE id = ? AND payment_status = 'pending'`,
      [payment.paymentUrl, payment.qrPayload, payment.transactionId, order.id]
    );
    if (updateResult.affectedRows !== 1) {
      throw new Error("Status pesanan berubah sebelum informasi pembayaran tersimpan.");
    }
    return NextResponse.json({
      orderId: order.orderId,
      paymentUrl: "/dashboard/riwayat",
      totalAmount,
    });
  } catch (error) {
    console.error("GoPay QRIS request failed:", error);
    await query(
      `UPDATE ticket_orders
       SET payment_status = 'failed', updated_at = UTC_TIMESTAMP(3)
       WHERE id = ? AND payment_status = 'pending'`,
      [order.id]
    );
    const integrationNotConfigured = error?.code === "GOPAY_NOT_CONFIGURED";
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
