import * as XLSX from "xlsx";
import { createDailyReportMonthReport } from "../../../../../lib/daily-report-template";
import { createClient } from "../../../../../lib/supabase/server";
import { isAdminRole } from "../../../../../lib/user-roles";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MONTH_PATTERN = /^(\d{4})-(\d{2})$/;

export async function GET(request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return Response.json({ error: "Sesi admin tidak valid. Silakan masuk kembali." }, { status: 401 });
  }
  if (!isAdminRole(user.app_metadata?.role)) {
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
  const [
    { data: destination, error: destinationError },
    { data: visitorCounts, error: visitorCountsError },
  ] = await Promise.all([
    supabase
      .from("destinations")
      .select("slug")
      .eq("id", destinationId)
      .maybeSingle(),
    supabase
      .from("visitor_counts")
      .select("visit_date, visitor_count, report_data")
      .eq("destination_id", destinationId)
      .gte("visit_date", startDate)
      .lt("visit_date", endDate)
      .order("visit_date", { ascending: true }),
  ]);

  if (destinationError) {
    return Response.json({ error: `Destinasi gagal dimuat: ${destinationError.message}` }, { status: 500 });
  }
  if (!destination) {
    return Response.json({ error: "Destinasi yang dipilih tidak ditemukan." }, { status: 404 });
  }
  if (visitorCountsError) {
    return Response.json({ error: `Data pengunjung gagal dimuat: ${visitorCountsError.message}` }, { status: 500 });
  }

  const workbook = createDailyReportMonthReport(
    XLSX,
    year,
    monthIndex,
    visitorCounts ?? []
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
