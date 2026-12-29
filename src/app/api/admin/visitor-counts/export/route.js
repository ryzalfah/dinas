import { headers } from "next/headers";
import * as XLSX from "xlsx";
import { createDailyReportMonthReport } from "../../../../../lib/daily-report-template";
import { auth } from "../../../../../lib/auth";
import { query } from "../../../../../lib/mysql";
import { isAdminRole } from "../../../../../lib/user-roles";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MONTH_PATTERN = /^(\d{4})-(\d{2})$/;

export async function GET(request) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    return Response.json({ error: "Sesi admin tidak valid. Silakan masuk kembali." }, { status: 401 });
  }
  if (!isAdminRole(session.user.role)) {
    return Response.json({ error: "Anda tidak memiliki akses untuk mengekspor laporan." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const destinationId = searchParams.get("destinationId") || "";
  const month = searchParams.get("month") || "";
  const monthMatch = month.match(MONTH_PATTERN);
  const year = monthMatch ? Number(monthMatch[1]) : 0;
  const monthNumber = monthMatch ? Number(monthMatch[2]) : 0;

  if (!UUID_PATTERN.test(destinationId)) {
    return Response.json({ error: "Destinasi yang dipilih tidak valid." }, { status: 400 });
  }
  if (!monthMatch || year < 1900 || year > 9998 || monthNumber < 1 || monthNumber > 12) {
    return Response.json({ error: "Bulan laporan tidak valid." }, { status: 400 });
  }

  const monthIndex = monthNumber - 1;
  const startDate = `${month}-01`;
  const endDate = new Date(Date.UTC(year, monthNumber, 1)).toISOString().slice(0, 10);
  const [destinations, visitorCounts] = await Promise.all([
    query("SELECT slug FROM destinations WHERE id = ? LIMIT 1", [destinationId]),
    query(
      `SELECT DATE_FORMAT(visit_date, '%Y-%m-%d') AS visit_date,
              visitor_count, report_data
       FROM visitor_counts
       WHERE destination_id = ? AND visit_date >= ? AND visit_date < ?
       ORDER BY visit_date ASC`,
      [destinationId, startDate, endDate]
    ),
  ]);
  const destination = destinations[0];
  if (!destination) {
    return Response.json({ error: "Destinasi yang dipilih tidak ditemukan." }, { status: 404 });
  }

  const workbook = createDailyReportMonthReport(
    XLSX,
    year,
    monthIndex,
    visitorCounts
  );
  const file = XLSX.write(workbook, { type: "array", bookType: "xlsx" });
  const filename = `laporan-pengunjung-${destination.slug}-${month}.xlsx`;

  return new Response(file, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
