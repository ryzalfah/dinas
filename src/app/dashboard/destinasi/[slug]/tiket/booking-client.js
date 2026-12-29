"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import SiteNav from "../../../site-nav";
import SiteFooter from "../../../site-footer";

const CARD_SHADOW = "shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1),0_8px_10px_-6px_rgba(0,0,0,0.1)]";
const INPUT_CLASS =
  "w-full rounded-[10px] border border-[#D1D5DC] bg-white px-4 py-3 text-[15px] text-[#0A0A0A] outline-none placeholder:text-[#0A0A0A]/50 focus:border-[#0092B8]";
const LABEL_CLASS = "flex items-center gap-2 text-[13px] font-medium text-[#364153]";

const formatRupiah = (value) => `Rp ${value.toLocaleString("id-ID")}`;

function stroke(props) {
  return { fill: "none", stroke: "currentColor", strokeWidth: 1.33333, strokeLinecap: "round", strokeLinejoin: "round", ...props };
}

function TicketIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <g stroke="#007595" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1.667 7.5a2.5 2.5 0 0 1 0 5v1.667a1.667 1.667 0 0 0 1.666 1.666h13.334a1.667 1.667 0 0 0 1.666-1.666V12.5a2.5 2.5 0 0 1 0-5V5.833a1.667 1.667 0 0 0-1.666-1.666H3.333A1.667 1.667 0 0 0 1.667 5.833V7.5Z" />
        <path d="M10.833 4.167v1.666M10.833 14.167v1.666M10.833 9.167v1.666" />
      </g>
    </svg>
  );
}

function DarkCalendarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" {...stroke()}>
      <path d="M5.333 1.333V4M10.667 1.333V4M3.333 2.667h9.334c.736 0 1.333.597 1.333 1.333v9.333c0 .737-.597 1.334-1.333 1.334H3.333A1.333 1.333 0 0 1 2 13.333V4c0-.736.597-1.333 1.333-1.333ZM2 6.667h12" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" {...stroke()}>
      <path d="M10.667 14v-1.333A2.667 2.667 0 0 0 8 10H4a2.667 2.667 0 0 0-2.667 2.667V14M6 7.333a2.667 2.667 0 1 0 0-5.333 2.667 2.667 0 0 0 0 5.333ZM14.667 14v-1.333a2.667 2.667 0 0 0-2-2.58M10.667 2.087a2.667 2.667 0 0 1 0 5.166" />
    </svg>
  );
}

function VehicleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" {...stroke()}>
      <path d="M12.667 11.333H14c.4 0 .667-.266.667-.666v-2c0-.6-.467-1.134-1-1.267-1.2-.333-3-.733-3-.733S9.8 5.733 9.2 5.133c-.333-.266-.733-.466-1.2-.466H3.333c-.4 0-.733.266-.933.6l-.933 1.933a1.9 1.9 0 0 0-.134.8v2.667c0 .4.267.666.667.666h1.333M4.667 12.667a1.333 1.333 0 1 0 0-2.667 1.333 1.333 0 0 0 0 2.667ZM6 11.333h4M11.333 12.667a1.333 1.333 0 1 0 0-2.667 1.333 1.333 0 0 0 0 2.667Z" />
    </svg>
  );
}

function CardIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="white" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16.667 4.167H3.333c-.92 0-1.666.746-1.666 1.666v8.334c0 .92.746 1.666 1.666 1.666h13.334c.92 0 1.666-.746 1.666-1.666V5.833c0-.92-.746-1.666-1.666-1.666ZM1.667 8.333h16.666" />
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#00C950" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      <path d="M14.534 6.667a6.667 6.667 0 1 1-3.2-4.444M6 7.333l2 2 6.667-6.666" />
    </svg>
  );
}

function PageShell({ children, ticketHref }) {
  return (
    <div className="flex flex-1 flex-col bg-white font-[family-name:var(--font-inter)]">
      <SiteNav ticketHref={ticketHref} />
      {children}
    </div>
  );
}

export default function TicketBookingClientPage({ destination, email }) {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    date: "",
    adults: 1,
    children: 0,
    vehicle: "motor",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const goHome = () => router.push("/dashboard");

  const { ticketPrices, vehiclePrices } = destination;
  const vehicle = vehiclePrices.find((item) => item.value === form.vehicle) ?? vehiclePrices[0];
  const adultTotal = ticketPrices.dewasa * form.adults;
  const childTotal = ticketPrices.anak * form.children;
  const total = adultTotal + childTotal + vehicle.price;
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));
  const updateCount = (field, min) => (event) => {
    const parsed = parseInt(event.target.value, 10);
    setForm((prev) => ({ ...prev, [field]: Number.isNaN(parsed) ? min : Math.max(min, parsed) }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destinationId: destination.id,
          name: form.name,
          phone: form.phone,
          visitDate: form.date,
          adults: form.adults,
          children: form.children,
          vehicle: form.vehicle,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Pesanan tiket gagal dibuat.");
      window.location.assign(result.paymentUrl);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Pesanan tiket gagal dibuat.");
      setIsSubmitting(false);
    }
  };

  const summaryRows = [
    { label: `Tiket Dewasa × ${form.adults}`, value: formatRupiah(adultTotal) },
    { label: `Tiket Anak × ${form.children}`, value: formatRupiah(childTotal) },
    ...(vehicle.price > 0
      ? [{ label: `Parkir ${vehicle.label.split(" - ")[0]}`, value: formatRupiah(vehicle.price) }]
      : []),
  ];

  return (
    <PageShell ticketHref={`/dashboard/destinasi/${destination.slug}/tiket`}>
      <section className="bg-[linear-gradient(180deg,#ECFEFF_0%,#FFFFFF_100%)] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
          <span className="flex items-center gap-2 rounded-full bg-[#CEFAFE] px-4 py-2 text-[15px] text-[#007595]">
            <TicketIcon />
            Pemesanan Online
          </span>
          <h1 className="text-3xl font-bold leading-10 text-[#101828] sm:text-[34px]">Pesan Tiket Anda</h1>
          <p className="text-[15px] text-[#4A5565]">
            Hindari antrian panjang dengan memesan tiket secara online di {destination.title}
          </p>
        </div>

        <div className="mx-auto mt-10 grid w-full max-w-[900px] grid-cols-1 items-start gap-6 sm:mt-14 sm:gap-8 lg:grid-cols-2">
          <div className={`min-w-0 rounded-2xl bg-white p-5 ${CARD_SHADOW} sm:p-8`}>
            <h2 className="text-[23px] font-bold text-[#101828]">Formulir Pemesanan</h2>

            <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label htmlFor="name" className={LABEL_CLASS}>Nama Lengkap</label>
                  <input id="name" required type="text" minLength={2} maxLength={120} value={form.name} onChange={update("name")} placeholder="Masukkan nama lengkap" className={INPUT_CLASS} />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="email" className={LABEL_CLASS}>Email akun</label>
                  <input id="email" type="email" value={email} readOnly className={`${INPUT_CLASS} bg-[#F9FAFB]`} />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="phone" className={LABEL_CLASS}>Nomor Telepon</label>
                  <input id="phone" required type="tel" inputMode="tel" pattern="[0-9+\s()-]{9,24}" value={form.phone} onChange={update("phone")} placeholder="08xxxxxxxxxx" className={INPUT_CLASS} />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="date" className={LABEL_CLASS}><DarkCalendarIcon />Tanggal Kunjungan</label>
                  <input id="date" required type="date" min={today} value={form.date} onChange={update("date")} className={INPUT_CLASS} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="adults" className={LABEL_CLASS}><UsersIcon />Dewasa</label>
                    <input id="adults" required type="number" min={1} max={10} value={form.adults} onChange={updateCount("adults", 1)} className={INPUT_CLASS} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label htmlFor="children" className="flex h-5 items-center text-[13px] font-medium text-[#364153]">Anak-anak</label>
                    <input id="children" type="number" min={0} max={10} value={form.children} onChange={updateCount("children", 0)} className={INPUT_CLASS} />
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="vehicle" className={LABEL_CLASS}><VehicleIcon />Jenis Kendaraan</label>
                  <select id="vehicle" value={form.vehicle} onChange={update("vehicle")} className={INPUT_CLASS}>
                    {vehiclePrices.map((item) => (
                      <option key={item.value} value={item.value}>{item.label}</option>
                    ))}
                  </select>
                </div>
                {submitError && (
                  <p role="alert" className="rounded-lg bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]">
                    {submitError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-1 flex items-center justify-center gap-2 rounded-[10px] bg-[#0092B8] py-4 text-[15px] font-semibold text-white shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1),0_4px_6px_-4px_rgba(0,0,0,0.1)] disabled:cursor-wait disabled:opacity-70"
                >
                  <CardIcon />
                  {isSubmitting ? "Menyiapkan QRIS GoPay..." : "Bayar dengan QRIS GoPay"}
                </button>
              </form>
          </div>

          <div className="flex flex-col gap-6">
            <div className={`rounded-2xl bg-[linear-gradient(135deg,#0092B8_0%,#1447E6_100%)] p-5 text-white ${CARD_SHADOW} sm:p-8`}>
              <h2 className="text-[23px] font-bold">Ringkasan Harga</h2>
              <div className="mt-6 flex flex-col">
                {summaryRows.map((row) => (
                  <div key={row.label} className="flex items-center justify-between border-b border-[#00D3F2] py-3.5 text-[15px]">
                    <span className="min-w-0 pr-3">{row.label}</span>
                      <span className="shrink-0 text-sm font-semibold">{row.value}</span>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between">
                <span className="text-[19px] font-bold">Total</span>
                <span className="text-right text-xl font-bold sm:text-2xl">{formatRupiah(total)}</span>
              </div>
            </div>

            <div className={`rounded-2xl bg-white p-5 ${CARD_SHADOW} sm:p-8`}>
              <h3 className="text-base font-bold text-[#101828]">Harga Tiket</h3>
              <div className="mt-4 flex flex-col gap-3 text-[15px] text-[#364153]">
                <div className="flex justify-between"><span>Dewasa</span><span className="font-medium">{formatRupiah(ticketPrices.dewasa)}</span></div>
                <div className="flex justify-between"><span>Anak-anak (3-12 tahun)</span><span className="font-medium">{formatRupiah(ticketPrices.anak)}</span></div>
                <div className="flex justify-between"><span>Balita (&lt; 3 tahun)</span><span className="font-semibold text-[#00A63E]">Gratis</span></div>
              </div>
              <div className="my-6 border-t border-[#F3F4F6]" />
              <h4 className="text-[15px] font-bold text-[#101828]">Fasilitas Termasuk:</h4>
              <ul className="mt-4 flex flex-col gap-2.5">
                {destination.facilities.slice(0, 4).map((facility) => (
                  <li key={facility} className="flex items-center gap-2 text-[13px] text-[#4A5565]">
                    <CheckCircleIcon />
                    {facility}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter
        contactItems={[
          destination.location,
          destination.contact.phone,
          destination.contact.email,
        ]}
      />
    </PageShell>
  );
}
