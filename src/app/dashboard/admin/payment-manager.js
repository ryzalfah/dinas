"use client";

import { useActionState } from "react";
import { confirmTicketPayment } from "./actions";

function formatRupiah(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

function formatDate(value) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

function paymentStatusLabel(status) {
  return {
    pending: "Menunggu pembayaran",
    paid: "Lunas",
    failed: "Gagal/kedaluwarsa",
    refunded: "Dikembalikan",
  }[status] ?? status;
}

function paymentMethodLabel(method) {
  if (method === "qris-gopay-static") return "QRIS GoPay statis";
  if (method === "qris-gopay") return "QRIS GoPay";
  return method || "Belum tercatat";
}

function OrderCard({ order }) {
  const [state, formAction, isPending] = useActionState(confirmTicketPayment, {});
  const canConfirm = order.payment_status === "pending" || order.payment_status === "failed";

  return (
    <article className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-semibold text-[#101828]">{order.destination_name}</h2>
          <p className="mt-1 break-all font-mono text-xs text-[#667085]">{order.order_id}</p>
          <p className="mt-2 text-sm text-[#475467]">
            {order.buyer_name} · Kunjungan {order.visit_date}
          </p>
          <p className="mt-1 text-xs text-[#667085]">
            Dibuat {formatDate(order.created_at)} · {paymentMethodLabel(order.provider_payment_type)}
          </p>
        </div>
        <div className="sm:text-right">
          <p className="text-lg font-bold text-[#101828]">{formatRupiah(order.total_amount)}</p>
          <span className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
            order.payment_status === "paid"
              ? "bg-[#ECFDF3] text-[#027A48]"
              : order.payment_status === "pending"
                ? "bg-[#FFFAEB] text-[#B54708]"
                : order.payment_status === "failed"
                  ? "bg-[#FEF3F2] text-[#B42318]"
                  : "bg-[#F2F4F7] text-[#475467]"
          }`}>
            {paymentStatusLabel(order.payment_status)}
          </span>
        </div>
      </div>

      {order.manual_payment_confirmed_at && (
        <div className="mt-4 rounded-lg bg-[#F8FAFC] p-3 text-sm text-[#475467]">
          <p>
            Dikonfirmasi manual {formatDate(order.manual_payment_confirmed_at)}
            {order.manual_payment_reference ? ` · Ref: ${order.manual_payment_reference}` : ""}
          </p>
          {order.manual_payment_confirmation_note && (
            <p className="mt-1">{order.manual_payment_confirmation_note}</p>
          )}
        </div>
      )}

      {canConfirm && (
        <form action={formAction} className="mt-5 border-t border-[#EAECF0] pt-4">
          <input type="hidden" name="order_id" value={order.id} />
          <p className="mb-3 text-sm font-semibold text-[#344054]">
            Konfirmasi hanya setelah transaksi terlihat di riwayat GoPay Merchant.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-medium text-[#344054] sm:col-span-2">
              Alasan konfirmasi *
              <textarea
                className="mt-1 w-full rounded-lg border border-[#D1D5DC] bg-white px-3 py-2.5 text-sm text-[#101828] outline-none focus:border-[#0092B8]"
                name="confirmation_note"
                required
                minLength={10}
                maxLength={1000}
                rows={2}
                placeholder="Contoh: mutasi QRIS sudah tercatat di GoPay Merchant"
              />
            </label>
            <label className="text-sm font-medium text-[#344054]">
              Referensi transaksi (opsional)
              <input
                className="mt-1 w-full rounded-lg border border-[#D1D5DC] bg-white px-3 py-2.5 text-sm text-[#101828] outline-none focus:border-[#0092B8]"
                name="payment_reference"
                maxLength={200}
                autoComplete="off"
              />
            </label>
          </div>
          {state.error && (
            <p role="alert" className="mt-3 rounded-lg bg-[#FEF3F2] px-3 py-2 text-sm text-[#B42318]">
              {state.error}
            </p>
          )}
          {state.success && (
            <p role="status" className="mt-3 rounded-lg bg-[#ECFDF3] px-3 py-2 text-sm text-[#027A48]">
              {state.success}
            </p>
          )}
          <button
            type="submit"
            disabled={isPending}
            className="mt-3 rounded-lg bg-[#027A48] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#039855] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Menyimpan..." : "Konfirmasi sudah dibayar"}
          </button>
        </form>
      )}
    </article>
  );
}

export default function AdminPaymentManager({ orders }) {
  if (orders.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#D0D5DD] bg-white px-5 py-10 text-center text-sm text-[#667085]">
        Belum ada pesanan pembayaran.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => <OrderCard key={order.id} order={order} />)}
      <p className="text-xs text-[#667085]">Menampilkan maksimal 100 pesanan terbaru.</p>
    </div>
  );
}
