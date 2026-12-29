"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { query, withMysqlTransaction } from "../../../lib/mysql";
import { requireAdminUser } from "../../../lib/require-admin";
import { requireSuperAdminUser } from "../../../lib/require-super-admin";
import { VEHICLE_OPTIONS } from "../../../lib/destination-pricing";
import { MIN_VISITOR_HISTORY_DAYS } from "../../../lib/visitor-workbook";
import { USER_ROLES } from "../../../lib/user-roles";
import { createDynamicQrisPayload } from "../../../lib/payments/qris";
import { confirmManualTicketPayment } from "../../../lib/ticket-service";

const DESTINATIONS_PATH = "/dashboard/admin/destinasi";
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_VISITOR_IMPORT_ROWS = 5000;

function getText(formData, name) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function getPrice(formData, name, label) {
  const value = getText(formData, name);
  const price = Number(value);

  if (!value || !Number.isSafeInteger(price) || price < 0) {
    throw new Error(`${label} harus berupa bilangan bulat nol atau lebih.`);
  }

  return price;
}

function getSocialUrl(formData, name, platform, domain) {
  const value = getText(formData, name);
  if (!value) return null;
  if (value.length > 500) {
    throw new Error(`Tautan ${platform} maksimal 500 karakter.`);
  }

  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`Tautan ${platform} tidak valid.`);
  }

  if (
    url.protocol !== "https:"
    || url.username
    || url.password
    || (url.hostname !== domain && !url.hostname.endsWith(`.${domain}`))
  ) {
    throw new Error(`Gunakan tautan HTTPS dari ${domain} untuk akun ${platform}.`);
  }

  return url.toString();
}

function parseDestination(formData) {
  const name = getText(formData, "name");
  const slug = getText(formData, "slug").toLowerCase();
  const category = getText(formData, "category");
  const address = getText(formData, "address");
  const contactEmail = getText(formData, "contact_email");
  const qrisStaticPayload = getText(formData, "qris_static_payload");
  let imageUrls;

  if (!name || !category || !address) {
    throw new Error("Nama, kategori, dan alamat wajib diisi.");
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error("Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.");
  }

  try {
    imageUrls = JSON.parse(getText(formData, "image_urls") || "[]");
  } catch {
    throw new Error("Daftar foto tidak valid. Coba pilih ulang foto destinasi.");
  }

  if (!Array.isArray(imageUrls) || imageUrls.length > 20) {
    throw new Error("Maksimal 20 foto untuk setiap destinasi.");
  }

  for (const imageUrl of imageUrls) {
    if (typeof imageUrl !== "string") {
      throw new Error("Daftar foto tidak valid.");
    }
    if (imageUrl.startsWith("/api/uploads/destinations/")) {
      if (!/^\/api\/uploads\/destinations\/[A-Za-z0-9_-]{1,36}\/[0-9a-f-]{36}\.webp$/i.test(imageUrl)) {
        throw new Error("URL foto destinasi lokal tidak valid.");
      }
    } else {
      let parsedImageUrl;
      try {
        parsedImageUrl = new URL(imageUrl);
      } catch {
        throw new Error("URL foto tidak valid.");
      }
      if (!["http:", "https:"].includes(parsedImageUrl.protocol)) {
        throw new Error("URL foto harus menggunakan HTTP atau HTTPS.");
      }
    }
  }

  if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
    throw new Error("Format email kontak tidak valid.");
  }
  if (qrisStaticPayload.length > 2000) {
    throw new Error("Payload QRIS statis maksimal 2.000 karakter.");
  }
  if (qrisStaticPayload) {
    try {
      createDynamicQrisPayload(qrisStaticPayload, 50123);
    } catch {
      throw new Error("Payload QRIS statis tidak valid. Pastikan menyalin teks QRIS statis merchant yang lengkap.");
    }
  }

  const vehiclePrices = VEHICLE_OPTIONS.map((vehicle) => ({
    value: vehicle.value,
    label: vehicle.label,
    price: getPrice(
      formData,
      `vehicle_price_${vehicle.value}`,
      `Harga parkir ${vehicle.label}`
    ),
  }));

  return {
    qrisStaticPayload,
    destination: {
      slug,
      name,
      category,
      description: getText(formData, "description") || null,
      address,
      image_urls: imageUrls,
      image_url: imageUrls[0] || null,
      ticket_price_adult: getPrice(formData, "ticket_price_adult", "Harga tiket dewasa"),
      ticket_price_child: getPrice(formData, "ticket_price_child", "Harga tiket anak"),
      vehicle_prices: vehiclePrices,
      contact_phone: getText(formData, "contact_phone") || null,
      contact_email: contactEmail || null,
      facebook_url: getSocialUrl(formData, "facebook_url", "Facebook", "facebook.com"),
      instagram_url: getSocialUrl(formData, "instagram_url", "Instagram", "instagram.com"),
      tiktok_url: getSocialUrl(formData, "tiktok_url", "TikTok", "tiktok.com"),
      opening_hours: getText(formData, "opening_hours") || null,
      facilities: getText(formData, "facilities")
        .split("\n")
        .map((facility) => facility.trim())
        .filter(Boolean),
      is_active: formData.get("is_active") === "on",
    },
  };
}

export async function saveDestination(_previousState, formData) {
  const currentUser = await requireAdminUser();

  let parsedDestination;
  try {
    parsedDestination = parseDestination(formData);
  } catch (error) {
    return { error: error.message };
  }
  const { destination, qrisStaticPayload } = parsedDestination;

  const id = getText(formData, "id");
  if (id && !UUID_PATTERN.test(id)) {
    return { error: "ID destinasi tidak valid." };
  }

  let savedDestinationId;
  try {
    savedDestinationId = await withMysqlTransaction(async (connection) => {
      const values = [
        destination.slug,
        destination.name,
        destination.category,
        destination.description,
        destination.address,
        destination.image_url,
        JSON.stringify(destination.image_urls),
        destination.ticket_price_adult,
        destination.ticket_price_child,
        JSON.stringify(destination.vehicle_prices),
        destination.contact_phone,
        destination.contact_email,
        destination.facebook_url,
        destination.instagram_url,
        destination.tiktok_url,
        destination.opening_hours,
        JSON.stringify(destination.facilities),
        destination.is_active,
      ];
      const destinationId = id || randomUUID();

      if (id) {
        const [existing] = await connection.execute(
          "SELECT id FROM destinations WHERE id = ? LIMIT 1 FOR UPDATE",
          [id]
        );
        if (existing.length === 0) return null;
        await connection.execute(
          `UPDATE destinations
           SET slug = ?, name = ?, category = ?, description = ?, address = ?,
               image_url = ?, image_urls = ?, ticket_price_adult = ?,
               ticket_price_child = ?, vehicle_prices = ?, contact_phone = ?,
               contact_email = ?, facebook_url = ?, instagram_url = ?,
               tiktok_url = ?, opening_hours = ?, facilities = ?, is_active = ?
           WHERE id = ?`,
          [...values, id]
        );
      } else {
        await connection.execute(
          `INSERT INTO destinations (
             id, slug, name, category, description, address, image_url, image_urls,
             ticket_price_adult, ticket_price_child, vehicle_prices, contact_phone,
             contact_email, facebook_url, instagram_url, tiktok_url, opening_hours,
             facilities, is_active
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [destinationId, ...values]
        );
      }

      if (qrisStaticPayload) {
        await connection.execute(
          `INSERT INTO destination_payment_settings
             (destination_id, qris_static_payload, updated_by)
           VALUES (?, ?, ?)
           ON DUPLICATE KEY UPDATE
             qris_static_payload = VALUES(qris_static_payload),
             updated_by = VALUES(updated_by)`,
          [destinationId, qrisStaticPayload, currentUser.id]
        );
      } else {
        await connection.execute(
          "DELETE FROM destination_payment_settings WHERE destination_id = ?",
          [destinationId]
        );
      }
      return destinationId;
    });
  } catch (error) {
    console.error("Destination save failed:", error);
    return { error: `Destinasi gagal disimpan: ${error instanceof Error ? error.message : "Kesalahan database."}` };
  }
  if (!savedDestinationId) {
    return { error: "Destinasi tidak ditemukan atau tidak dapat diperbarui." };
  }

  revalidatePath(DESTINATIONS_PATH);
  revalidatePath("/dashboard");
  return { success: id ? "Perubahan destinasi berhasil disimpan." : "Destinasi berhasil ditambahkan." };
}

export async function confirmTicketPayment(_previousState, formData) {
  const currentUser = await requireAdminUser("/dashboard/admin/pembayaran");
  const orderId = getText(formData, "order_id");
  const confirmationNote = getText(formData, "confirmation_note");
  const paymentReference = getText(formData, "payment_reference");

  if (!UUID_PATTERN.test(orderId)) {
    return { error: "ID pesanan tidak valid." };
  }
  if (confirmationNote.length < 10 || confirmationNote.length > 1000) {
    return { error: "Alasan konfirmasi harus berisi 10–1.000 karakter." };
  }
  if (paymentReference.length > 200) {
    return { error: "Referensi transaksi maksimal 200 karakter." };
  }

  const result = await confirmManualTicketPayment(
    orderId,
    currentUser.id,
    confirmationNote,
    paymentReference
  );
  if (result === "not_found") {
    return { error: "Pesanan tidak ditemukan." };
  }
  if (result === "not_eligible") {
    return { error: "Hanya pesanan pending atau failed yang dapat dikonfirmasi." };
  }
  if (result === "already_paid") {
    return { error: "Pesanan ini sudah berstatus lunas." };
  }
  if (result !== "paid") {
    console.error("Manual payment confirmation returned an invalid result.");
    return { error: "Respons konfirmasi pembayaran tidak valid." };
  }

  revalidatePath("/dashboard/admin/pembayaran");
  revalidatePath("/dashboard/riwayat");
  return { success: "Pembayaran berhasil dikonfirmasi. QR tiket tersedia di riwayat pembelian." };
}

export async function deleteDestination(_previousState, formData) {
  await requireAdminUser();

  const id = getText(formData, "id");
  if (!UUID_PATTERN.test(id)) {
    return { error: "ID destinasi tidak valid." };
  }

  const [existing] = await query("SELECT id FROM destinations WHERE id = ? LIMIT 1", [id]);
  if (!existing) return { error: "Destinasi tidak ditemukan." };
  await query("DELETE FROM destinations WHERE id = ?", [id]);

  revalidatePath(DESTINATIONS_PATH);
  revalidatePath("/dashboard");
  return { success: "Destinasi berhasil dihapus." };
}

export async function importVisitorCounts(_previousState, formData) {
  await requireAdminUser();

  const destinationId = getText(formData, "destination_id");
  if (!UUID_PATTERN.test(destinationId)) {
    return { error: "Pilih destinasi yang valid." };
  }

  let submittedRows;
  try {
    submittedRows = JSON.parse(getText(formData, "visitor_rows") || "[]");
  } catch {
    return { error: "Data Excel tidak valid. Silakan pilih dan baca ulang file." };
  }

  if (!Array.isArray(submittedRows) || submittedRows.length > MAX_VISITOR_IMPORT_ROWS) {
    return { error: `Maksimal ${MAX_VISITOR_IMPORT_ROWS} baris dapat diimpor sekaligus.` };
  }

  const rowsByDate = new Map();
  for (const row of submittedRows) {
    const parsedDate =
      typeof row?.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(row.date)
        ? new Date(`${row.date}T00:00:00.000Z`)
        : null;
    if (
      !row ||
      !parsedDate ||
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== row.date ||
      !Number.isSafeInteger(row.visitor_count) ||
      row.visitor_count < 0
    ) {
      return { error: "Data berisi tanggal atau jumlah pengunjung yang tidak valid." };
    }
    rowsByDate.set(row.date, row.visitor_count);
  }

  const dates = [...rowsByDate.keys()].sort();
  if (dates.length < MIN_VISITOR_HISTORY_DAYS) {
    return { error: `Data harus memiliki minimal ${MIN_VISITOR_HISTORY_DAYS} tanggal berbeda.` };
  }

  const [destination] = await query(
    "SELECT slug FROM destinations WHERE id = ? LIMIT 1",
    [destinationId]
  );
  if (!destination) {
    return { error: "Destinasi yang dipilih tidak ditemukan." };
  }

  const records = dates.map((date) => [destinationId, date, rowsByDate.get(date)]);
  await withMysqlTransaction(async (connection) => {
    for (let offset = 0; offset < records.length; offset += 500) {
      const batch = records.slice(offset, offset + 500);
      const placeholders = batch.map(() => "(?, ?, ?)").join(", ");
      await connection.execute(
        `INSERT INTO visitor_counts (destination_id, visit_date, visitor_count)
         VALUES ${placeholders}
         ON DUPLICATE KEY UPDATE visitor_count = VALUES(visitor_count)`,
        batch.flat()
      );
    }
  });

  revalidatePath(DESTINATIONS_PATH);
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/destinasi/${destination.slug}`);
  return { success: `${records.length} catatan harian berhasil diimpor. Data pada tanggal yang sama telah diperbarui.` };
}

export async function saveManualVisitorCount(_previousState, formData) {
  await requireAdminUser();

  const destinationId = getText(formData, "destination_id");
  if (!UUID_PATTERN.test(destinationId)) {
    return { error: "Pilih destinasi yang valid." };
  }

  const visitDate = getText(formData, "visit_date");
  const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(visitDate)
    ? new Date(`${visitDate}T00:00:00.000Z`)
    : null;
  if (
    !parsedDate ||
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== visitDate
  ) {
    return { error: "Tanggal kunjungan tidak valid." };
  }

  const visitorCountValue = getText(formData, "visitor_count");
  const visitorCount = Number(visitorCountValue);
  if (
    !/^\d+$/.test(visitorCountValue) ||
    !Number.isSafeInteger(visitorCount) ||
    visitorCount < 0
  ) {
    return { error: "Jumlah pengunjung harus berupa bilangan bulat nol atau lebih." };
  }

  const reportFields = [
    ["previous_ticket_count", "Jumlah sampai sebelumnya"],
    ["remaining_ticket_count", "Sisa karcis"],
    ["ticket_price", "Harga karcis"],
    ["ticket_revenue", "Jumlah pendapatan karcis"],
    ["restaurant_revenue", "Pendapatan rumah makan"],
    ["stall_revenue", "Pendapatan warung"],
    ["parking_motorcycle", "Parkir roda 2"],
    ["parking_car", "Parkir roda 4"],
    ["parking_bus", "Parkir bus"],
    ["other_rental", "Sewa lain-lain"],
    ["other_revenue", "Jumlah pendapatan lain-lain"],
    ["total_revenue", "Jumlah total pendapatan"],
  ];
  const reportData = {};

  for (const [field, label] of reportFields) {
    const value = getText(formData, field);
    if (!value) {
      reportData[field] = null;
      continue;
    }

    const number = Number(value);
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(number)) {
      return { error: `${label} harus berupa bilangan bulat nol atau lebih.` };
    }
    reportData[field] = number;
  }

  reportData.ticket_serial_number = getText(formData, "ticket_serial_number") || null;
  reportData.tickets_sold = visitorCount;
  reportData.sts_number = getText(formData, "sts_number") || null;
  reportData.notes = getText(formData, "notes") || null;
  if (reportData.ticket_serial_number?.length > 100) {
    return { error: "Nomor seri karcis maksimal 100 karakter." };
  }
  if (reportData.sts_number?.length > 100) {
    return { error: "No. STS maksimal 100 karakter." };
  }
  if (reportData.notes?.length > 2000) {
    return { error: "Keterangan maksimal 2.000 karakter." };
  }

  const [destination] = await query(
    "SELECT slug FROM destinations WHERE id = ? LIMIT 1",
    [destinationId]
  );
  if (!destination) {
    return { error: "Destinasi yang dipilih tidak ditemukan." };
  }

  await query(
    `INSERT INTO visitor_counts
       (destination_id, visit_date, visitor_count, report_data)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       visitor_count = VALUES(visitor_count),
       report_data = VALUES(report_data)`,
    [destinationId, visitDate, visitorCount, JSON.stringify(reportData)]
  );

  revalidatePath(DESTINATIONS_PATH);
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/destinasi/${destination.slug}`);
  return { success: `Data pengunjung tanggal ${visitDate} berhasil disimpan. Data pada tanggal yang sama telah diperbarui.` };
}

export async function setUserRole(_previousState, formData) {
  const currentUser = await requireSuperAdminUser();
  const userId = getText(formData, "user_id");
  const role = getText(formData, "role");
  const allowedRoles = Object.values(USER_ROLES);

  if (!/^[A-Za-z0-9_-]{1,36}$/.test(userId)) {
    return { error: "ID akun tidak valid." };
  }
  if (!allowedRoles.includes(role)) {
    return { error: "Role yang dipilih tidak valid." };
  }
  if (userId === currentUser.id) {
    return { error: "Role akun Anda sendiri tidak dapat diubah dari halaman ini." };
  }

  let userData;
  try {
    userData = await withMysqlTransaction(async (connection) => {
      const [superAdmins] = await connection.execute(
        "SELECT id FROM `user` WHERE role = ? FOR UPDATE",
        [USER_ROLES.superAdmin]
      );
      const [users] = await connection.execute(
        "SELECT id, email, role FROM `user` WHERE id = ? LIMIT 1 FOR UPDATE",
        [userId]
      );
      if (users.length === 0) return { error: "Akun yang dipilih tidak ditemukan." };
      if (
        users[0].role === USER_ROLES.superAdmin
        && role !== USER_ROLES.superAdmin
        && superAdmins.length <= 1
      ) {
        return { error: "Role super admin terakhir tidak dapat dicabut. Tetapkan super admin lain terlebih dahulu." };
      }

      await connection.execute(
        "UPDATE `user` SET role = ? WHERE id = ?",
        [role, userId]
      );
      return { email: users[0].email };
    });
  } catch (error) {
    console.error("User role update failed:", error);
    return { error: `Role akun gagal diperbarui: ${error instanceof Error ? error.message : "Kesalahan database."}` };
  }
  if (userData.error) return userData;

  revalidatePath(DESTINATIONS_PATH);
  revalidatePath("/dashboard/admin/pengguna");
  return { success: `Role akun ${userData.email || userId} berhasil diubah menjadi ${role === USER_ROLES.user ? "Pengguna" : role === USER_ROLES.admin ? "Admin" : "Super admin"}.` };
}
