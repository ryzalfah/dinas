"use client";

import { useActionState, useState } from "react";
import { saveManualVisitorCount } from "./actions";

const FIELD_CLASS =
  "mt-1 w-full rounded-lg border border-[#D1D5DC] bg-white px-3 py-2.5 text-sm text-[#101828] outline-none focus:border-[#0092B8]";
const LABEL_CLASS = "block text-sm font-medium text-[#344054]";

const ticketFields = [
  { name: "ticket_serial_number", label: "No. seri karcis", type: "text" },
  { name: "previous_ticket_count", label: "Jmlh s/d lalu", type: "number" },
  { name: "visitor_count", label: "Jmlh yang terjual", type: "number", required: true },
  { name: "remaining_ticket_count", label: "Sisa karcis", type: "number" },
  { name: "ticket_price", label: "Karcis (Rp)", type: "number" },
  { name: "ticket_revenue", label: "Jumlah karcis (Rp)", type: "number" },
];

const otherRevenueFields = [
  { name: "restaurant_revenue", label: "Rumah makan (Rp)" },
  { name: "stall_revenue", label: "Warung (Rp)" },
  { name: "parking_motorcycle", label: "Parkir roda 2 (Rp)" },
  { name: "parking_car", label: "Parkir roda 4 (Rp)" },
  { name: "parking_bus", label: "Parkir bus (Rp)" },
  { name: "other_rental", label: "Sewa lain-lain (Rp)" },
  { name: "other_revenue", label: "Jumlah RP pendapatan lain-lain (Rp)" },
];

export default function VisitorDataManualEntry({ destinations }) {
  const [state, formAction, isPending] = useActionState(saveManualVisitorCount, {});
  const [visitDate, setVisitDate] = useState("");
  const weekday = visitDate
    ? new Date(`${visitDate}T00:00:00`).toLocaleDateString("id-ID", { weekday: "long" })
    : "";

  return (
    <section className="mb-8 rounded-2xl border border-[#D1E9FF] bg-white p-5 shadow-sm sm:p-7">
      <div>
        <h2 className="text-xl font-bold text-[#101828]">Input laporan harian</h2>
        <p className="mt-1 max-w-2xl text-sm text-[#667085]">
          Isi data sesuai kolom pada template laporan Excel. Hari akan ditentukan dari tanggal. Jika destinasi dan tanggal sudah memiliki data, nilainya akan diperbarui.
        </p>
      </div>

      <form action={formAction} className="mt-5 space-y-6">
        <div>
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-[#475467]">Identitas laporan</h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className={LABEL_CLASS}>
              Destinasi
              <select
                name="destination_id"
                required
                defaultValue=""
                disabled={destinations.length === 0}
                className={`${FIELD_CLASS} disabled:bg-[#F2F4F7]`}
              >
                <option value="">Pilih destinasi</option>
                {destinations.map((destination) => (
                  <option key={destination.id} value={destination.id}>{destination.name}</option>
                ))}
              </select>
            </label>
            <label className={LABEL_CLASS}>
              Hari
              <input
                type="text"
                value={weekday}
                readOnly
                placeholder="Otomatis dari tanggal"
                className={`${FIELD_CLASS} bg-[#F9FAFB] capitalize`}
              />
            </label>
            <label className={LABEL_CLASS}>
              Tanggal
              <input
                type="date"
                name="visit_date"
                required
                value={visitDate}
                onChange={(event) => setVisitDate(event.target.value)}
                className={FIELD_CLASS}
              />
            </label>
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-[#475467]">Karcis masuk</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ticketFields.map((field) => (
              <label key={field.name} className={LABEL_CLASS}>
                {field.label}{field.required ? " *" : ""}
                <input
                  type={field.type}
                  name={field.name}
                  min={field.type === "number" ? "0" : undefined}
                  step={field.type === "number" ? "1" : undefined}
                  required={field.required}
                  inputMode={field.type === "number" ? "numeric" : undefined}
                  className={FIELD_CLASS}
                />
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-[#667085]">
            Jumlah yang terjual wajib diisi karena digunakan untuk data historis dan prediksi pengunjung.
          </p>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-[#475467]">Pendapatan lain-lain</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {otherRevenueFields.map((field) => (
              <label key={field.name} className={LABEL_CLASS}>
                {field.label}
                <input
                  type="number"
                  name={field.name}
                  min="0"
                  step="1"
                  inputMode="numeric"
                  className={FIELD_CLASS}
                />
              </label>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-[#475467]">Total dan keterangan</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={LABEL_CLASS}>
              Jumlah total pendapatan (Rp)
              <input type="number" name="total_revenue" min="0" step="1" inputMode="numeric" className={FIELD_CLASS} />
            </label>
            <label className={LABEL_CLASS}>
              No. STS
              <input type="text" name="sts_number" maxLength={100} className={FIELD_CLASS} />
            </label>
            <label className={`${LABEL_CLASS} sm:col-span-2`}>
              Keterangan
              <textarea name="notes" rows={3} maxLength={2000} className={FIELD_CLASS} />
            </label>
          </div>
        </div>

        {state.error && (
          <p role="alert" className="rounded-lg bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]">
            {state.error}
          </p>
        )}
        {state.success && (
          <p role="status" className="rounded-lg bg-[#ECFDF3] px-4 py-3 text-sm text-[#027A48]">
            {state.success}
          </p>
        )}
        <div>
          <button
            type="submit"
            disabled={isPending || destinations.length === 0}
            className="rounded-lg bg-[#0092B8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#007ea3] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Menyimpan..." : "Simpan data harian"}
          </button>
        </div>
      </form>
    </section>
  );
}
