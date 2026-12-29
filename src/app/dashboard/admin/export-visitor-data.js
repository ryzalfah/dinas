"use client";

import { useState } from "react";

export default function ExportVisitorData({ destinations }) {
  const [destinationId, setDestinationId] = useState("");
  const [month, setMonth] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!destinationId || !month) {
      setError("Pilih destinasi dan bulan laporan terlebih dahulu.");
      return;
    }

    setIsExporting(true);
    try {
      const query = new URLSearchParams({ destinationId, month });
      const response = await fetch(`/api/admin/visitor-counts/export?${query}`);
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || "Laporan Excel gagal dibuat.");
      }

      const file = await response.blob();
      const objectUrl = URL.createObjectURL(file);
      const downloadLink = document.createElement("a");
      downloadLink.href = objectUrl;
      downloadLink.download = `laporan-pengunjung-${month}.xlsx`;
      document.body.append(downloadLink);
      downloadLink.click();
      downloadLink.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Laporan Excel gagal dibuat.");
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <section className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm sm:p-7">
      <div>
        <h2 className="text-xl font-bold text-[#101828]">Pilih laporan yang akan diekspor</h2>
        <p className="mt-1 max-w-2xl text-sm text-[#667085]">
          File Excel mengikuti template laporan harian dan berisi data untuk destinasi serta bulan yang dipilih.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-[#344054]">
          Destinasi
          <select
            required
            value={destinationId}
            onChange={(event) => setDestinationId(event.target.value)}
            className="mt-1 w-full rounded-lg border border-[#D1D5DC] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0092B8]"
          >
            <option value="">Pilih destinasi</option>
            {destinations.map((destination) => (
              <option key={destination.id} value={destination.id}>{destination.name}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium text-[#344054]">
          Bulan laporan
          <input
            type="month"
            required
            value={month}
            onChange={(event) => setMonth(event.target.value)}
            className="mt-1 w-full rounded-lg border border-[#D1D5DC] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0092B8]"
          />
        </label>
        {error && (
          <p role="alert" className="rounded-lg bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318] sm:col-span-2">
            {error}
          </p>
        )}
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={isExporting || destinations.length === 0}
            className="rounded-lg bg-[#0092B8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#007ea3] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isExporting ? "Menyiapkan Excel..." : "Unduh laporan Excel"}
          </button>
        </div>
      </form>
    </section>
  );
}
