const MAX_ROWS = 5000;
export const MIN_VISITOR_HISTORY_DAYS = 30;

const REPORT_VISITOR_HEADERS = new Set([
  "jumlah_yang_terjual",
  "jmlh_yang_terjual",
  "jumlah_tiket_terjual",
  "tiket_terjual",
]);
const STANDARD_VISITOR_HEADERS = new Set([
  "jumlah_pengunjung",
  "visitor_count",
  "jumlah_tiket_masuk",
  "tiket_masuk_terjual",
]);

function normalizeHeader(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\s-]+/g, "_");
}

function formatDateCell(value, XLSX) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return [
      String(value.getFullYear()).padStart(4, "0"),
      String(value.getMonth() + 1).padStart(2, "0"),
      String(value.getDate()).padStart(2, "0"),
    ].join("-");
  }

  if (typeof value === "number") {
    const date = XLSX.SSF.parse_date_code(value);
    if (!date) return null;
    return [
      String(date.y).padStart(4, "0"),
      String(date.m).padStart(2, "0"),
      String(date.d).padStart(2, "0"),
    ].join("-");
  }

  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  const isoDate = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoDate) {
    return `${isoDate[1]}-${isoDate[2].padStart(2, "0")}-${isoDate[3].padStart(2, "0")}`;
  }

  const slashDate = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (!slashDate) return null;

  const first = Number(slashDate[1]);
  const second = Number(slashDate[2]);
  let year = Number(slashDate[3]);
  if (year < 100) year += year < 70 ? 2000 : 1900;
  const month = first > 12 ? second : first;
  const day = first > 12 ? first : second;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date.toISOString().slice(0, 10);
}

function findColumns(sheetRows) {
  const searchLimit = Math.min(sheetRows.length, 20);
  for (let rowIndex = 0; rowIndex < searchLimit; rowIndex += 1) {
    const headers = sheetRows[rowIndex].map(normalizeHeader);
    const dateColumn = headers.findIndex((header) => header === "tanggal" || header === "date");
    if (dateColumn < 0) continue;

    for (let countRowIndex = rowIndex; countRowIndex <= Math.min(rowIndex + 3, searchLimit - 1); countRowIndex += 1) {
      const countHeaders = sheetRows[countRowIndex].map(normalizeHeader);
      const visitorColumn = countHeaders.findIndex((header) =>
        STANDARD_VISITOR_HEADERS.has(header) || REPORT_VISITOR_HEADERS.has(header)
      );
      if (visitorColumn < 0) continue;

      return {
        dateColumn,
        visitorColumn,
        firstDataRow: Math.max(rowIndex, countRowIndex) + 1,
        sourceType: countHeaders.some((header) => REPORT_VISITOR_HEADERS.has(header))
          ? "daily-report"
          : "standard",
      };
    }
  }
  return null;
}

function parseVisitorCount(value) {
  if (typeof value === "number") {
    return Number.isSafeInteger(value) && value >= 0 ? value : null;
  }
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^\d+$/.test(trimmed)) return Number(trimmed);
  if (/^\d{1,3}(?:[.,]\d{3})+$/.test(trimmed)) {
    return Number(trimmed.replace(/[.,]/g, ""));
  }
  return null;
}

export function parseVisitorWorkbook(workbook, XLSX) {
  if (!workbook.SheetNames.length) {
    throw new Error("File Excel tidak memiliki sheet.");
  }

  const parsedByDate = new Map();
  let sourceType = "";
  let processedSheets = 0;

  for (const sheetName of workbook.SheetNames) {
    const worksheet = workbook.Sheets[sheetName];
    const sheetRows = XLSX.utils.sheet_to_json(worksheet, {
      header: 1,
      defval: null,
      raw: true,
    });
    const columns = findColumns(sheetRows);
    if (!columns) continue;
    processedSheets += 1;
    if (columns.sourceType === "daily-report") sourceType = "daily-report";

    const range = worksheet["!ref"]
      ? XLSX.utils.decode_range(worksheet["!ref"])
      : { s: { r: 0 } };

    for (let rowIndex = columns.firstDataRow; rowIndex < sheetRows.length; rowIndex += 1) {
      const row = sheetRows[rowIndex];
      if (row.every((value) => value === null || value === "")) continue;

      const date = formatDateCell(row[columns.dateColumn], XLSX);
      if (!date) {
        const dateText = String(row[columns.dateColumn] ?? "").trim().toLowerCase();
        if (
          !dateText ||
          dateText.startsWith("jumlah") ||
          dateText.startsWith("total") ||
          dateText.startsWith("pendapatan")
        ) {
          continue;
        }
        const rawCount = row[columns.visitorColumn];
        if (rawCount !== null && rawCount !== undefined && rawCount !== "") {
          const worksheetRow = range.s.r + rowIndex + 1;
          throw new Error(`Tanggal pada sheet "${sheetName}", baris ${worksheetRow} tidak valid.`);
        }
        continue;
      }

      const rawCount = row[columns.visitorColumn];
      if (rawCount === null || rawCount === undefined || rawCount === "") continue;

      const visitorCount = parseVisitorCount(rawCount);
      const worksheetRow = range.s.r + rowIndex + 1;
      if (visitorCount === null) {
        throw new Error(`Jumlah pengunjung pada sheet "${sheetName}", baris ${worksheetRow} tidak valid.`);
      }

      parsedByDate.set(date, visitorCount);
    }
  }

  if (processedSheets === 0) {
    throw new Error("Kolom tanggal serta jumlah pengunjung/tiket terjual tidak ditemukan.");
  }

  const rows = [...parsedByDate.entries()]
    .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
    .map(([date, visitor_count]) => ({ date, visitor_count }));
  if (rows.length < MIN_VISITOR_HISTORY_DAYS) {
    throw new Error(`Data harus memiliki minimal ${MIN_VISITOR_HISTORY_DAYS} tanggal berbeda; ditemukan ${rows.length}.`);
  }
  if (rows.length > MAX_ROWS) {
    throw new Error(`Maksimal ${MAX_ROWS} baris data dapat diimpor sekaligus.`);
  }

  return { rows, sourceType: sourceType || "standard", sheetsProcessed: processedSheets };
}
