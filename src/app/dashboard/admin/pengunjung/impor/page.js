import Link from "next/link";
import { createClient } from "../../../../../lib/supabase/server";
import VisitorDataImporter from "../../visitor-data-importer";

export const dynamic = "force-dynamic";

export default async function ImportVisitorDataPage() {
  const supabase = await createClient();
  const { data: destinations, error } = await supabase
    .from("destinations")
    .select("id, name")
    .order("name", { ascending: true });

  const destinationList = destinations ?? [];

  return (
    <div>
      <Link href="/dashboard/admin/pengunjung" className="text-sm font-semibold text-[#007595] hover:underline">
        ← Kembali ke data pengunjung
      </Link>
      <div className="mb-6 mt-5">
        <h1 className="text-3xl font-bold text-[#101828]">Impor data dari Excel</h1>
        <p className="mt-2 text-sm text-[#667085]">Unggah laporan untuk memperbarui riwayat kunjungan destinasi.</p>
      </div>
      {error && (
        <div role="alert" className="mb-6 rounded-xl border border-[#FDA29B] bg-[#FEF3F2] p-4 text-sm text-[#B42318]">
          Daftar destinasi gagal dimuat: {error.message}
        </div>
      )}
      <VisitorDataImporter
        destinations={destinationList.map(({ id, name }) => ({ id, name }))}
      />
    </div>
  );
}
