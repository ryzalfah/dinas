import "server-only";
import { randomUUID } from "node:crypto";
import { getMysqlPool, query, withMysqlTransaction } from "./mysql";

export async function expireStaticQrisOrders() {
  const executor = getMysqlPool();
  const [result] = await executor.execute(
    `UPDATE ticket_orders
     SET payment_status = 'failed', updated_at = UTC_TIMESTAMP(3)
     WHERE payment_status = 'pending'
       AND provider_payment_type = 'qris-gopay-static'
       AND payment_expires_at <= UTC_TIMESTAMP(3)`
  );
  return result.affectedRows;
}

export async function confirmStaticQrisPayment(notificationId, amount, textHash) {
  return withMysqlTransaction(async (connection) => {
    const [existingNotifications] = await connection.execute(
      "SELECT notification_id FROM ticket_payment_notifications WHERE notification_id = ? LIMIT 1",
      [notificationId]
    );
    if (existingNotifications.length > 0) return "duplicate";

    const [orders] = await connection.execute(
      `SELECT id
       FROM ticket_orders
       WHERE total_amount = ?
         AND payment_status = 'pending'
         AND provider_payment_type = 'qris-gopay-static'
         AND payment_expires_at > UTC_TIMESTAMP(3)
       LIMIT 1
       FOR UPDATE`,
      [amount]
    );
    if (orders.length === 0) return "ignored";

    const orderId = orders[0].id;
    try {
      await connection.execute(
        `INSERT INTO ticket_payment_notifications
           (notification_id, notification_text_hash, matched_ticket_order_id)
         VALUES (?, ?, ?)`,
        [notificationId, textHash, orderId]
      );
    } catch (error) {
      if (error?.code === "ER_DUP_ENTRY") return "duplicate";
      throw error;
    }

    const [updateResult] = await connection.execute(
      `UPDATE ticket_orders
       SET payment_status = 'paid', paid_at = UTC_TIMESTAMP(3), updated_at = UTC_TIMESTAMP(3)
       WHERE id = ? AND payment_status = 'pending'`,
      [orderId]
    );
    if (updateResult.affectedRows !== 1) return "ignored";
    return "paid";
  });
}

export async function confirmManualTicketPayment(orderId, adminId, note, reference) {
  return withMysqlTransaction(async (connection) => {
    const [orders] = await connection.execute(
      "SELECT payment_status FROM ticket_orders WHERE id = ? LIMIT 1 FOR UPDATE",
      [orderId]
    );
    if (orders.length === 0) return "not_found";
    if (orders[0].payment_status === "paid") return "already_paid";
    if (!["pending", "failed"].includes(orders[0].payment_status)) return "not_eligible";

    await connection.execute(
      `UPDATE ticket_orders
       SET payment_status = 'paid',
           paid_at = UTC_TIMESTAMP(3),
           updated_at = UTC_TIMESTAMP(3),
           manual_payment_confirmed_by = ?,
           manual_payment_confirmed_at = UTC_TIMESTAMP(3),
           manual_payment_confirmation_note = ?,
           manual_payment_reference = ?
       WHERE id = ?`,
      [adminId, note, reference || null, orderId]
    );
    return "paid";
  });
}

export async function registerTicketVerification(ticketOrderId, verifiedBy) {
  return withMysqlTransaction(async (connection) => {
    const [orders] = await connection.execute(
      `SELECT payment_status, DATE_FORMAT(visit_date, '%Y-%m-%d') AS visit_date
       FROM ticket_orders
       WHERE id = ?
       LIMIT 1
       FOR UPDATE`,
      [ticketOrderId]
    );
    if (orders.length === 0) return { code: "not_found" };
    if (orders[0].payment_status !== "paid") {
      return { code: "not_paid", paymentStatus: orders[0].payment_status };
    }

    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    if (orders[0].visit_date !== today) return { code: "wrong_date" };

    const [counts] = await connection.execute(
      "SELECT COUNT(*) AS verification_count FROM ticket_verifications WHERE ticket_order_id = ?",
      [ticketOrderId]
    );
    const verificationCount = Number(counts[0].verification_count);
    if (verificationCount >= 2) return { code: "limit_reached", count: 2 };

    await connection.execute(
      `INSERT INTO ticket_verifications (id, ticket_order_id, verified_by)
       VALUES (?, ?, ?)`,
      [randomUUID(), ticketOrderId, verifiedBy]
    );
    return { code: "verified", count: verificationCount + 1 };
  });
}

export async function getTicketVerificationCounts(ticketOrderIds) {
  if (ticketOrderIds.length === 0) return [];
  const placeholders = ticketOrderIds.map(() => "?").join(", ");
  return query(
    `SELECT ticket_order_id, COUNT(*) AS verification_count
     FROM ticket_verifications
     WHERE ticket_order_id IN (${placeholders})
     GROUP BY ticket_order_id`,
    ticketOrderIds
  );
}
