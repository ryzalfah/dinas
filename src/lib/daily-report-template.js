const MONTHS = [
  "JANUARI",
  "FEBRUARI",
  "MARET",
  "APRIL",
  "MEI",
  "JUNI",
  "JULI",
  "AGUSTUS",
  "SEPTEMBER",
  "OKTOBER",
  "NOVEMBER",
  "DESEMBER",
];

const REPORT_MERGES = [
  "B2:T2",
  "B4:T4",
  "B6:B8",
  "C6:C8",
  "D6:J6",
  "K6:R6",
  "S6:S8",
  "T6:T8",
  "D7:D8",
  "E7:E8",
  "F7:F8",
  "G7:G8",
  "H7:H8",
  "I7:I8",
  "J7:J8",
  "K7:K8",
  "L7:L8",
  "M7:O7",
  "P7:P8",
  "Q7:Q8",
  "R7:R8",
].map((range) => {
  const [start, end] = range.split(":");
  return {
    s: { r: Number(start.match(/\d+/)[0]) - 1, c: start.charCodeAt(0) - 65 },
    e: { r: Number(end.match(/\d+/)[0]) - 1, c: end.charCodeAt(0) - 65 },
  };
});

function blankRow() {
  return Array(20).fill(null);
}

function setCells(row, entries) {
  for (const [column, value] of entries) {
    row[column - 65] = value;
  }
}

function excelDateSerial(year, monthIndex, day) {
  return Date.UTC(year, monthIndex, day) / 86400000 + 25569;
}

function createMonthSheet(XLSX, monthIndex, year) {
  const monthName = MONTHS[monthIndex];
  const rows = Array.from({ length: 8 }, blankRow);

  setCells(rows[1], [[66, "LAPORAN PENDAPATAN HARIAN"]]);
  setCells(rows[3], [[66, `BULAN ${monthName} ${year}`]]);
  setCells(rows[5], [
    [66, "HARI"],
    [67, "TANGGAL"],
    [68, "KARCIS MASUK"],
    [75, "PENDAPATAN LAIN-LAIN"],
    [83, "JUMLAH TOTAL PENDAPATAN RP"],
    [84, "KETERANGAN"],
  ]);
  setCells(rows[6], [
    [68, "NO. SERI KARCIS"],
    [69, "JMLH S/D LALU"],
    [70, "JMLH YANG TERJUAL"],
    [71, "SISA KARCIS"],
    [72, "KARCIS RP"],
    [73, "JUMLAH RP"],
    [75, "RUMAH MAKAN"],
    [76, "WARUNG"],
    [77, "PARKIR"],
    [80, "SEWA LAIN-LAIN"],
    [81, "JUMLAH RP"],
    [82, "NO STS"],
  ]);
  setCells(rows[7], [
    [77, "RODA 2"],
    [78, "RODA 4"],
    [79, "BUS"],
  ]);

  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(Date.UTC(year, monthIndex, day));
    const row = blankRow();
    setCells(row, [
      [66, date.toLocaleDateString("id-ID", { weekday: "long", timeZone: "UTC" })],
      [67, excelDateSerial(year, monthIndex, day)],
    ]);
    rows.push(row);
  }

  const worksheet = XLSX.utils.aoa_to_sheet(rows);
  worksheet["!merges"] = REPORT_MERGES;
  worksheet["!cols"] = [
    { wch: 3 },
    { wch: 12 },
    { wch: 14 },
    { wch: 18 },
    { wch: 18 },
    { wch: 18 },
    { wch: 14 },
    { wch: 14 },
    { wch: 18 },
    { wch: 12 },
    { wch: 16 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 16 },
    { wch: 16 },
    { wch: 12 },
    { wch: 22 },
    { wch: 24 },
    { wch: 18 },
  ];
  worksheet["!rows"] = [
    { hpt: 8 },
    { hpt: 22 },
    { hpt: 22 },
    { hpt: 20 },
    { hpt: 8 },
    { hpt: 30 },
    { hpt: 36 },
    { hpt: 20 },
  ];

  for (let day = 1; day <= daysInMonth; day += 1) {
    const cell = worksheet[`C${8 + day}`];
    if (cell) cell.z = "m/d/yy";
  }

  return worksheet;
}

export function createDailyReportTemplate(XLSX, year = 2026) {
  const workbook = XLSX.utils.book_new();

  MONTHS.forEach((month, monthIndex) => {
    const sheetName =
      monthIndex === 0 ? `${month} ${year}` : `${month[0]}${month.slice(1).toLowerCase()}`;
    XLSX.utils.book_append_sheet(
      workbook,
      createMonthSheet(XLSX, monthIndex, year),
      sheetName
    );
  });

  return workbook;
}

export function createDailyReportMonthReport(XLSX, year, monthIndex, visitorCounts) {
  const month = MONTHS[monthIndex];
  const sheetName =
    monthIndex === 0 ? `${month} ${year}` : `${month[0]}${month.slice(1).toLowerCase()}`;
  const worksheet = createMonthSheet(XLSX, monthIndex, year);

  for (const record of visitorCounts) {
    const [recordYear, recordMonth, day] = record.visit_date.split("-").map(Number);
    if (recordYear !== year || recordMonth !== monthIndex + 1) continue;
    const row = 8 + day;
    const reportData = record.report_data ?? {};
    const values = {
      D: reportData.ticket_serial_number,
      E: reportData.previous_ticket_count,
      F: record.visitor_count,
      G: reportData.remaining_ticket_count,
      H: reportData.ticket_price,
      I: reportData.ticket_revenue,
      K: reportData.restaurant_revenue,
      L: reportData.stall_revenue,
      M: reportData.parking_motorcycle,
      N: reportData.parking_car,
      O: reportData.parking_bus,
      P: reportData.other_rental,
      Q: reportData.other_revenue,
      R: reportData.sts_number,
      S: reportData.total_revenue,
      T: reportData.notes,
    };

    for (const [column, value] of Object.entries(values)) {
      if (value === null || value === undefined || value === "") continue;
      worksheet[`${column}${row}`] = {
        t: typeof value === "number" ? "n" : "s",
        v: value,
      };
    }
  }

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  return workbook;
}
