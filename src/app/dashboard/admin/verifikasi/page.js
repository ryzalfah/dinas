import { requireAdminUser } from "../../../../lib/supabase/require-admin";
import TicketVerificationForm from "../tiket-verifikasi-form";

export const dynamic = "force-dynamic";

export default async function TicketVerificationPage({ searchParams }) {
  await requireAdminUser();
  const params = await searchParams;
  const initialCode = typeof params?.code === "string" ? params.code : "";

  return (
    <div>
      <div className="mb-6">
        <p className="text-sm font-semibold text-[#007595]">Operasional</p>
        <h1 className="mt-2 text-3xl font-bold text-[#101828]">Verifikasi tiket</h1>
        <p className="mt-2 text-sm text-[#667085]">Pastikan tiket asli, sudah dibayar, dan digunakan pada tanggal yang benar.</p>
      </div>
      <TicketVerificationForm initialCode={initialCode} />
    </div>
  );
}
