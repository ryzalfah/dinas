import Link from "next/link";

const actions = [
  {
    href: "/dashboard/admin/pengunjung/input",
    title: "Input data harian",
    description: "Catat jumlah pengunjung untuk satu destinasi dan tanggal.",
    label: "Input data",
  },
  {
    href: "/dashboard/admin/pengunjung/impor",
    title: "Impor laporan Excel",
    description: "Unggah riwayat pengunjung menggunakan file laporan.",
    label: "Impor data",
  },
  {
    href: "/dashboard/admin/pengunjung/ekspor",
    title: "Ekspor laporan bulanan",
    description: "Unduh laporan Excel sesuai destinasi dan bulan yang dipilih.",
    label: "Ekspor laporan",
  },
];

export default function VisitorDataPage() {
  return (
    <div>
      <div className="mb-8">
        <p className="text-sm font-semibold text-[#007595]">Pengelolaan</p>
        <h1 className="mt-2 text-3xl font-bold text-[#101828]">Data pengunjung</h1>
        <p className="mt-2 text-sm text-[#667085]">Pilih cara untuk menambahkan atau memperbarui data pengunjung.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {actions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="group rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm transition hover:border-[#9ADBEA] hover:shadow-md"
          >
            <h2 className="text-lg font-bold text-[#101828]">{action.title}</h2>
            <p className="mt-2 text-sm leading-6 text-[#667085]">{action.description}</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#007595]">
              {action.label}
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
