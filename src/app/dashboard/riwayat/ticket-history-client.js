"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import Image from "next/image";
import { useRouter } from "next/navigation";
import SiteNav from "../site-nav";

const formatRupiah = (value) => `Rp ${Number(value).toLocaleString("id-ID")}`;
const MAX_TICKET_USES = 2;
const formatDate = (value) => {
  if (!value) return "-";
  return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

function paymentLabel(status) {
  return {
    pending: "Menunggu pembayaran",
    paid: "Lunas",
    failed: "Gagal atau kedaluwarsa",
    refunded: "Dikembalikan",
  }[status] ?? status;
}

function paymentMethodLabel(method) {
  if (method === "qris-gopay-static") return "QRIS GoPay (kode unik)";
  if (method === "qris-gopay" || method === "qris") return "QRIS GoPay";
  return method;
}

function TicketQr({ code }) {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(
      `${window.location.origin}/dashboard/admin/verifikasi?code=${encodeURIComponent(code)}`,
      { errorCorrectionLevel: "H", margin: 1, width: 220 }
    ).then((dataUrl) => {
      if (active) setQrDataUrl(dataUrl);
    }).catch((caughtError) => {
      if (active) {
        setError(caughtError instanceof Error ? caughtError.message : "QR tiket gagal dibuat.");
      }
    });
    return () => {
      active = false;
    };
  }, [code]);

  if (error) {
    return <p role="alert" className="text-sm text-[#B42318]">{error}</p>;
  }
  if (!qrDataUrl) {
    return <p className="text-sm text-[#667085]">Menyiapkan QR tiket...</p>;
  }

  return (
    <div className="flex flex-col items-center gap-2 rounded-xl bg-white p-3">
      <Image
        src={qrDataUrl}
        alt="QR code tiket untuk diverifikasi admin"
        width={176}
        height={176}
        unoptimized
      />
      <p className="font-[family-name:var(--font-jetbrains)] text-xs text-[#667085]">Tunjukkan QR ini kepada petugas</p>
    </div>
  );
}

function PaymentQr({ order }) {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [error, setError] = useState("");
  const qrValue = order.payment_url;

  useEffect(() => {
    if (!qrValue || /^https?:\/\//i.test(qrValue)) return undefined;
    let active = true;
    QRCode.toDataURL(qrValue, {
      errorCorrectionLevel: "H",
      margin: 1,
      width: 260,
    }).then((dataUrl) => {
      if (active) setQrDataUrl(dataUrl);
    }).catch((caughtError) => {
      if (active) {
        setError(caughtError instanceof Error
          ? caughtError.message
          : "QR pembayaran gagal dibuat.");
      }
    });
    return () => {
      active = false;
    };
  }, [qrValue]);

  if (!qrValue) return null;

  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4">
      {/^https?:\/\//i.test(qrValue) ? (
        <a
          href={qrValue}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg bg-[#0092B8] px-4 py-2 text-sm font-semibold text-white"
        >
          Buka QRIS GoPay
        </a>
      ) : error ? (
        <p role="alert" className="text-sm text-[#B42318]">{error}</p>
      ) : qrDataUrl ? (
        <Image
          src={qrDataUrl}
          alt={`QRIS GoPay untuk pembayaran ${formatRupiah(order.total_amount)}`}
          width={260}
          height={260}
          unoptimized
        />
      ) : (
        <p className="text-sm text-[#667085]">Menyiapkan QR pembayaran...</p>
      )}
      <p className="text-center text-xs text-[#667085]">
        Bayar tepat <strong>{formatRupiah(order.total_amount)}</strong> melalui aplikasi GoPay atau aplikasi QRIS.
      </p>
      {order.payment_expires_at && order.provider_payment_type === "qris-gopay-static" && (
        <p className="text-center text-xs text-[#B54708]">
          Berlaku sampai {new Date(order.payment_expires_at).toLocaleString("id-ID", {
            timeZone: "Asia/Jakarta",
            dateStyle: "medium",
            timeStyle: "short",
          })} WIB
        </p>
      )}
      {order.payment_deeplink_url && (
        <a
          href={order.payment_deeplink_url}
          target="_blank"
          rel="noreferrer"
          className="text-sm font-semibold text-[#0092B8] hover:underline"
        >
          Buka halaman pembayaran
        </a>
      )}
    </div>
  );
}

export default function TicketHistoryClient({
  orders: initialOrders,
  verificationCounts: initialVerificationCounts = {},
  loadError = "",
  usageLoadError = "",
}) {
  const router = useRouter();
  const [orders, setOrders] = useState(initialOrders);
  const [verificationCounts, setVerificationCounts] = useState(initialVerificationCounts);
  const [usageError, setUsageError] = useState(usageLoadError);
  const [refreshingId, setRefreshingId] = useState("");
  const [errors, setErrors] = useState({});
  const hasPaidOrders = orders.some((order) => order.payment_status === "paid");
  const hasPendingOrders = orders.some((order) => order.payment_status === "pending");
  const pendingOrderIds = orders
    .filter((order) => order.payment_status === "pending")
    .map((order) => order.id)
    .join("|");

  useEffect(() => {
    if (!hasPendingOrders) return undefined;

    let active = true;
    async function refreshPendingStatuses() {
      for (const orderId of pendingOrderIds.split("|").filter(Boolean)) {
        try {
          const response = await fetch(`/api/tickets/${encodeURIComponent(orderId)}/status`, {
            cache: "no-store",
          });
          const result = await response.json();
          if (!response.ok) continue;
          if (active) {
            setOrders((current) => current.map((item) => (
              item.id === orderId ? { ...item, payment_status: result.paymentStatus } : item
            )));
          }
        } catch {
          // Biarkan tombol periksa status manual tetap tersedia.
        }
      }
    }

    refreshPendingStatuses();
    const intervalId = setInterval(refreshPendingStatuses, 5000);
    return () => {
      active = false;
      clearInterval(intervalId);
    };
  }, [hasPendingOrders, pendingOrderIds]);

  useEffect(() => {
    if (!hasPaidOrders) return undefined;

    let active = true;
    async function refreshUsageCounts() {
      try {
        const response = await fetch("/api/tickets/usage", { cache: "no-store" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Status penggunaan tiket gagal dimuat.");
        if (active) {
          setVerificationCounts(result.verificationCounts ?? {});
          setUsageError("");
        }
      } catch (caughtError) {
        if (active) {
          setUsageError(caughtError instanceof Error
            ? caughtError.message
            : "Status penggunaan tiket gagal dimuat.");
        }
      }
    }

    const intervalId = setInterval(refreshUsageCounts, 5000);
    window.addEventListener("focus", refreshUsageCounts);
    return () => {
      active = false;
      clearInterval(intervalId);
      window.removeEventListener("focus", refreshUsageCounts);
    };
  }, [hasPaidOrders]);

  async function refreshStatus(orderId) {
    setRefreshingId(orderId);
    setErrors((current) => ({ ...current, [orderId]: "" }));
    try {
      const response = await fetch(`/api/tickets/${encodeURIComponent(orderId)}/status?refresh=provider`);
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Status pembayaran gagal diperiksa.");
      setOrders((current) => current.map((order) => (
        order.id === orderId ? { ...order, payment_status: result.paymentStatus } : order
      )));
    } catch (error) {
      setErrors((current) => ({
        ...current,
        [orderId]: error instanceof Error ? error.message : "Status pembayaran gagal diperiksa.",
      }));
    } finally {
      setRefreshingId("");
    }
  }

  return (
    <div className="flex flex-1 flex-col bg-white font-[family-name:var(--font-inter)]">
      <SiteNav />
      <section className="flex-1 bg-[linear-gradient(180deg,#ECFEFF_0%,#FFFFFF_100%)] px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
          <span className="rounded-full bg-[#CEFAFE] px-4 py-2 text-[15px] text-[#007595]">Riwayat Pemesanan</span>
          <h1 className="text-3xl font-bold leading-10 text-[#101828] sm:text-[34px]">Riwayat Pembelian Tiket</h1>
          <p className="text-sm text-[#4A5565] sm:text-[15px]">
            Pesanan tersimpan di akun Anda. QR tiket muncul setelah pembayaran terkonfirmasi.
          </p>
        </div>

        <div className="mx-auto mt-8 flex w-full max-w-[900px] flex-col gap-6 sm:mt-12">
          {usageError && (
            <p role="alert" className="rounded-xl border border-[#FDA29B] bg-[#FEF3F2] p-4 text-sm text-[#B42318]">
              {usageError}
            </p>
          )}
          {loadError ? (
            <p role="alert" className="rounded-xl border border-[#FDA29B] bg-[#FEF3F2] p-4 text-sm text-[#B42318]">{loadError}</p>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-[#D1D5DC] bg-white/70 px-5 py-12 text-center sm:px-6 sm:py-16">
              <p className="text-sm font-medium text-[#4A5565]">Belum ada riwayat pembelian tiket.</p>
              <button
                onClick={() => router.push("/dashboard")}
                className="rounded-[10px] bg-[#0092B8] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#007ea3]"
              >
                Pilih Destinasi
              </button>
            </div>
          ) : orders.map((order) => (
            <article
              key={order.id}
              className="rounded-2xl bg-white p-4 shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1),0_4px_6px_-4px_rgba(0,0,0,0.1)] sm:p-6"
            >
              <div className="flex flex-col gap-3 border-b border-[#F3F4F6] pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h2 className="break-words text-base font-bold text-[#101828] sm:text-lg">{order.destination_name}</h2>
                  <p className="mt-1 font-[family-name:var(--font-jetbrains)] text-[11px] text-[#6A7282] sm:text-xs">
                    {order.order_id} · dipesan {formatDate(order.created_at.slice(0, 10))}
                  </p>
                </div>
                <span className={`inline-flex w-fit rounded-full px-3 py-1 text-[11px] font-semibold sm:text-xs ${
                  order.payment_status === "paid"
                    ? "bg-[#ECFDF3] text-[#027A48]"
                    : order.payment_status === "pending"
                      ? "bg-[#FFF7ED] text-[#C2410C]"
                      : "bg-[#FEF3F2] text-[#B42318]"
                }`}>
                  {paymentLabel(order.payment_status)}
                </span>
              </div>

              <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
                <div className="flex justify-between gap-3"><dt className="text-[#4A5565]">Tanggal kunjungan</dt><dd className="font-medium text-[#101828]">{formatDate(order.visit_date)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-[#4A5565]">Pemesan</dt><dd className="font-medium text-[#101828]">{order.buyer_name}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-[#4A5565]">Tiket</dt><dd className="font-medium text-[#101828]">{order.adult_count} dewasa, {order.child_count} anak</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-[#4A5565]">Kendaraan</dt><dd className="font-medium text-[#101828]">{order.vehicle_label}</dd></div>
                {order.provider_payment_type && (
                  <div className="flex justify-between gap-3"><dt className="text-[#4A5565]">Metode pembayaran</dt><dd className="font-medium text-[#101828]">{paymentMethodLabel(order.provider_payment_type)}</dd></div>
                )}
              </dl>

              <div className="mt-5 flex flex-col gap-4 border-t border-[#F3F4F6] pt-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  {order.payment_status === "paid" && (
                    <>
                      {(verificationCounts[order.id] ?? 0) > 0 && (
                        <p
                          role="status"
                          className={`mb-3 rounded-lg px-4 py-3 text-sm font-medium ${
                            verificationCounts[order.id] >= MAX_TICKET_USES
                              ? "bg-[#FEF3F2] text-[#B42318]"
                              : "bg-[#FFF7ED] text-[#C2410C]"
                          }`}
                        >
                          {verificationCounts[order.id] >= MAX_TICKET_USES
                            ? `Tiket sudah digunakan ${verificationCounts[order.id]} kali. Batas penggunaan tercapai.`
                            : `Tiket sudah digunakan ${verificationCounts[order.id]} dari ${MAX_TICKET_USES} kali. Masih dapat digunakan ${MAX_TICKET_USES - verificationCounts[order.id]} kali.`}
                        </p>
                      )}
                      {(verificationCounts[order.id] ?? 0) < MAX_TICKET_USES
                        ? <TicketQr code={order.ticket_code} />
                        : <p className="text-sm font-semibold text-[#B42318]">QR tiket tidak lagi dapat digunakan.</p>}
                    </>
                  )}
                  {order.payment_status === "pending" && (
                    <div className="flex flex-col gap-3">
                      <PaymentQr order={order} />
                      <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => refreshStatus(order.id)}
                        disabled={refreshingId === order.id}
                        className="rounded-lg border border-[#D0D5DD] px-4 py-2 text-sm font-semibold text-[#344054] hover:bg-[#F9FAFB] disabled:opacity-60"
                      >
                        {refreshingId === order.id ? "Memeriksa..." : "Periksa status pembayaran"}
                      </button>
                      </div>
                    </div>
                  )}
                  {order.payment_status === "paid" && (
                    <button
                      type="button"
                      onClick={() => refreshStatus(order.id)}
                      disabled={refreshingId === order.id}
                      className="mt-3 rounded-lg border border-[#D0D5DD] px-4 py-2 text-sm font-semibold text-[#344054] hover:bg-[#F9FAFB] disabled:opacity-60"
                    >
                      {refreshingId === order.id ? "Memeriksa..." : "Periksa status pembayaran"}
                    </button>
                  )}
                  {errors[order.id] && <p role="alert" className="mt-2 text-sm text-[#B42318]">{errors[order.id]}</p>}
                  {order.payment_status === "refunded" && <p className="text-sm text-[#B42318]">Tiket tidak berlaku karena pembayaran dikembalikan.</p>}
                  {order.payment_status === "failed" && <p className="text-sm text-[#B42318]">Pembayaran gagal atau kedaluwarsa. Buat pesanan baru untuk mencoba lagi.</p>}
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-xs text-[#6A7282]">Total</span>
                  <p className="text-xl font-bold text-[#0092B8]">{formatRupiah(order.total_amount)}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
