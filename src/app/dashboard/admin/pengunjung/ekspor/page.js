import Link from "next/link";
import { query } from "../../../../../lib/mysql";
import ExportVisitorData from "../../export-visitor-data";

export const dynamic = "force-dynamic";

export default async function ExportVisitorDataPage() {
  const destinationList = await query(
    "SELECT id, name FROM destinations ORDER BY name ASC"
  );

  return (
    <div>
      <Link href="/dashboard/admin/pengunjung" className="text-sm font-semibold text-[#007595] hover:underline">
        ← Kembali ke data pengunjung
      </Link>
      <div className="mb-6 mt-5">
        <h1 className="text-3xl font-bold text-[#101828]">Ekspor laporan bulanan</h1>
        <p className="mt-2 text-sm text-[#667085]">
          Unduh data bulanan ke Excel dengan susunan kolom yang sama seperti template laporan.
        </p>
      </div>
      <ExportVisitorData
        destinations={destinationList.map(({ id, name }) => ({ id, name }))}
      />
    </div>
  );
}
