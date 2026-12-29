"use client";

import { useActionState, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { importVisitorCounts } from "./actions";
import {
  MIN_VISITOR_HISTORY_DAYS,
  parseVisitorWorkbook,
} from "../../../lib/visitor-workbook";
import { createDailyReportTemplate } from "../../../lib/daily-report-template";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export default function VisitorDataImporter({ destinations }) {
  const [state, formAction, isPending] = useActionState(importVisitorCounts, {});
  const [destinationId, setDestinationId] = useState("");
  const [rows, setRows] = useState([]);
  const [fileName, setFileName] = useState("");
  const [parseError, setParseError] = useState("");
  const [sourceType, setSourceType] = useState("");

  const selectedDestination = useMemo(
    () => destinations.find((destination) => destination.id === destinationId),
    [destinationId, destinations]
  );

  function downloadTemplate() {
    const workbook = createDailyReportTemplate(XLSX);
    XLSX.writeFile(workbook, "template-laporan-harian-wisata-2026.xlsx");
  }

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    setRows([]);
    setFileName("");
    setParseError("");
    setSourceType("");
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      setParseError("Ukuran file maksimal 10 MB.");
      event.target.value = "";
      return;
    }

    try {
      const workbook = XLSX.read(await file.arrayBuffer(), {
        type: "array",
        cellDates: false,
      });
      const parsedWorkbook = parseVisitorWorkbook(workbook, XLSX);
      setRows(parsedWorkbook.rows);
      setFileName(file.name);
      setSourceType(parsedWorkbook.sourceType);
    } catch (error) {
      setParseError(error instanceof Error ? error.message : "File Excel gagal dibaca.");
      event.target.value = "";
    }
  }

  return (
    <section className="mb-8 rounded-2xl border border-[#D1E9FF] bg-white p-5 shadow-sm sm:p-7">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#101828]">Form impor laporan pengunjung</h2>
          <p className="mt-1 max-w-2xl text-sm text-[#667085]">
            Impor riwayat harian dari Excel. Minimal 30 tanggal dengan data diperlukan; tanggal yang tidak tercatat boleh memiliki jeda.
          </p>
        </div>
        <button
          type="button"
          onClick={downloadTemplate}
          className="shrink-0 rounded-lg border border-[#D0D5DD] px-4 py-2 text-sm font-semibold text-[#344054] hover:bg-[#F9FAFB]"
        >
          Unduh template laporan harian 2026
        </button>
      </div>

      <form action={formAction} className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-[#344054]">
          Destinasi
          <select
            name="destination_id"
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
          File Excel (.xlsx / .xls), termasuk laporan bulanan
          <input
            type="file"
            accept=".xlsx,.xls"
            required
            onChange={handleFileChange}
            className="mt-1 w-full rounded-lg border border-[#D1D5DC] bg-white px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-[#EFF8FF] file:px-3 file:py-1.5 file:font-semibold file:text-[#175CD3]"
          />
        </label>
        <input type="hidden" name="visitor_rows" value={JSON.stringify(rows)} />
        {fileName && (
          <p className="text-sm text-[#027A48] sm:col-span-2">
            {fileName}: {rows.length} tanggal valid dari {sourceType === "daily-report"
              ? "kolom TANGGAL dan JMLH YANG TERJUAL (karcis masuk)"
              : "kolom tanggal dan jumlah pengunjung"}.
            {" "}Tanggal {rows[0]?.date} s.d. {rows.at(-1)?.date}. Tanggal tersimpan yang sama akan diperbarui.
          </p>
        )}
        {parseError && (
          <p role="alert" className="rounded-lg bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318] sm:col-span-2">
            {parseError}
          </p>
        )}
        {state.error && (
          <p role="alert" className="rounded-lg bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318] sm:col-span-2">
            {state.error}
          </p>
        )}
        {state.success && (
          <p role="status" className="rounded-lg bg-[#ECFDF3] px-4 py-3 text-sm text-[#027A48] sm:col-span-2">
            {state.success}
          </p>
        )}
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={isPending || rows.length < MIN_VISITOR_HISTORY_DAYS || !destinationId}
            className="rounded-lg bg-[#0092B8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#007ea3] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Mengimpor data..." : "Impor data pengunjung"}
          </button>
          {selectedDestination && (
            <span className="ml-3 text-sm text-[#667085]">untuk {selectedDestination.name}</span>
          )}
        </div>
      </form>
    </section>
  );
}
