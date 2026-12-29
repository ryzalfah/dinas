import Link from "next/link";
import { query } from "../../../../../lib/mysql";
import VisitorDataManualEntry from "../../visitor-data-manual-entry";

export const dynamic = "force-dynamic";

export default async function ManualVisitorEntryPage() {
  const destinationList = await query(
    "SELECT id, name FROM destinations ORDER BY name ASC"
  );

  return (
    <div>
      <Link href="/dashboard/admin/pengunjung" className="text-sm font-semibold text-[#007595] hover:underline">
        ← Kembali ke data pengunjung
      </Link>
      <div className="mb-6 mt-5">
        <h1 className="text-3xl font-bold text-[#101828]">Input data pengunjung harian</h1>
        <p className="mt-2 text-sm text-[#667085]">Masukkan jumlah pengunjung untuk satu destinasi dan tanggal.</p>
      </div>
      <VisitorDataManualEntry
        destinations={destinationList.map(({ id, name }) => ({ id, name }))}
      />
    </div>
  );
}
