import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { parseQrisNotificationAmounts } from "../../../../../lib/payments/qris";
import {
  createSupabaseAdminClient,
  isSupabaseAdminConfigured,
} from "../../../../../lib/supabase/admin";

export const runtime = "nodejs";

function hasValidSecret(provided, expected) {
  if (typeof provided !== "string" || !expected) return false;
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);
  return providedBuffer.length === expectedBuffer.length
    && timingSafeEqual(providedBuffer, expectedBuffer);
}

function getAllowedNotificationPackages() {
  return (process.env.GOPAY_NOTIFICATION_PACKAGES || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

function getAllowedNotificationTitles() {
  return (process.env.GOPAY_NOTIFICATION_TITLES || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

export async function POST(request) {
  const webhookSecret = process.env.GOPAY_STATIC_WEBHOOK_SECRET;
  if (!webhookSecret || webhookSecret.length < 32) {
    return NextResponse.json({ error: "Webhook QRIS belum dikonfigurasi dengan aman." }, { status: 503 });
  }
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Layanan pesanan belum dikonfigurasi." }, { status: 503 });
  }
  if (!hasValidSecret(request.headers.get("x-webhook-secret"), webhookSecret)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > 4096) {
    return NextResponse.json({ error: "Notifikasi terlalu besar." }, { status: 413 });
  }

  let notification;
  try {
    notification = await request.json();
  } catch {
    return NextResponse.json({ error: "Isi notifikasi tidak valid." }, { status: 400 });
  }
  if (JSON.stringify(notification).length > 4096) {
    return NextResponse.json({ error: "Notifikasi terlalu besar." }, { status: 413 });
  }

  const notificationText = notification?.notificationText;
  const notificationId = notification?.notificationId;
  const notificationPackage = notification?.notificationPackage;
  const notificationTitle = notification?.notificationTitle;
  if (
    typeof notificationText !== "string"
    || notificationText.length > 500
    || typeof notificationId !== "string"
    || notificationId.length < 8
    || notificationId.length > 200
  ) {
    return NextResponse.json(
      { error: "Notifikasi harus menyertakan teks dan ID notifikasi yang valid." },
      { status: 400 }
    );
  }

  const allowedPackages = getAllowedNotificationPackages();
  if (
    allowedPackages.length > 0
    && (
      typeof notificationPackage !== "string"
      || !allowedPackages.includes(notificationPackage.trim())
    )
  ) {
    return NextResponse.json({ status: "ignored", reason: "package-not-allowed" });
  }

  const allowedTitles = getAllowedNotificationTitles();
  if (
    allowedTitles.length > 0
    && (
      typeof notificationTitle !== "string"
      || !allowedTitles.some((title) =>
        notificationTitle.toLowerCase().includes(title.toLowerCase())
      )
    )
  ) {
    return NextResponse.json({ status: "ignored", reason: "title-not-allowed" });
  }

  const amounts = parseQrisNotificationAmounts(notificationText);
  if (amounts.length === 0) return NextResponse.json({ status: "ignored" });

  const adminClient = createSupabaseAdminClient();
  const textHash = createHash("sha256").update(notificationText).digest("hex");
  let finalResult = "ignored";
  for (const amount of amounts) {
    const { data: result, error } = await adminClient.rpc("confirm_static_qris_payment", {
      p_notification_id: notificationId,
      p_amount: amount,
      p_notification_text_hash: textHash,
    });

    if (error) {
      console.error("Static QRIS notification processing failed:", error.message);
      return NextResponse.json({ error: "Notifikasi pembayaran gagal diproses." }, { status: 500 });
    }

    if (result === "paid") {
      finalResult = "paid";
      break;
    }
    if (result === "duplicate") {
      finalResult = "duplicate";
      break;
    }
  }

  if (!["paid", "ignored", "duplicate"].includes(finalResult)) {
    console.error("Static QRIS notification returned an invalid result.");
    return NextResponse.json({ error: "Hasil notifikasi pembayaran tidak valid." }, { status: 500 });
  }

  return NextResponse.json({ status: finalResult });
}
