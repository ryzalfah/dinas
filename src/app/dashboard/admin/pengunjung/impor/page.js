import Link from "next/link";
import { query } from "../../../../../lib/mysql";
import VisitorDataImporter from "../../visitor-data-importer";

export const dynamic = "force-dynamic";

export default async function ImportVisitorDataPage() {
  const destinationList = await query(
    "SELECT id, name FROM destinations ORDER BY name ASC"
  );

  return (
    <div>
      <Link href="/dashboard/admin/pengunjung" className="text-sm font-semibold text-[#007595] hover:underline">
        ← Kembali ke data pengunjung
      </Link>
      <div className="mb-6 mt-5">
        <h1 className="text-3xl font-bold text-[#101828]">Impor data dari Excel</h1>
        <p className="mt-2 text-sm text-[#667085]">Unggah laporan untuk memperbarui riwayat kunjungan destinasi.</p>
      </div>
      <VisitorDataImporter
        destinations={destinationList.map(({ id, name }) => ({ id, name }))}
      />
    </div>
  );
}
