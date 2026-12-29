import Link from "next/link";
import { createClient } from "../../../../../lib/supabase/server";
import ExportVisitorData from "../../export-visitor-data";

export const dynamic = "force-dynamic";

export default async function ExportVisitorDataPage() {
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
        <h1 className="text-3xl font-bold text-[#101828]">Ekspor laporan bulanan</h1>
        <p className="mt-2 text-sm text-[#667085]">
          Unduh data bulanan ke Excel dengan susunan kolom yang sama seperti template laporan.
        </p>
      </div>
      {error && (
        <div role="alert" className="mb-6 rounded-xl border border-[#FDA29B] bg-[#FEF3F2] p-4 text-sm text-[#B42318]">
          Daftar destinasi gagal dimuat: {error.message}
        </div>
      )}
      <ExportVisitorData
        destinations={destinationList.map(({ id, name }) => ({ id, name }))}
      />
    </div>
  );
}
