import Link from "next/link";
import { query } from "../../../../lib/mysql";
import DestinationDeleteButton from "../destination-delete-button";

export const dynamic = "force-dynamic";

function formatRupiah(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default async function AdminDestinationsPage() {
  let destinationList = [];
  let loadError = "";
  try {
    destinationList = await query(
      `SELECT id, slug, name, category, address, ticket_price_adult,
              ticket_price_child, is_active, created_at
       FROM destinations
       ORDER BY created_at DESC`
    );
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Data destinasi gagal dimuat.";
  }

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#007595]">Pengelolaan</p>
          <h1 className="mt-2 text-3xl font-bold text-[#101828]">Destinasi wisata</h1>
          <p className="mt-2 text-sm text-[#667085]">Kelola informasi destinasi yang ditampilkan di aplikasi.</p>
        </div>
        <Link
          href="/dashboard/admin/destinasi/tambah"
          className="w-fit rounded-lg bg-[#0092B8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#007ea3]"
        >
          + Tambah destinasi
        </Link>
      </div>

      {loadError && (
        <div role="alert" className="mb-6 rounded-xl border border-[#FDA29B] bg-[#FEF3F2] p-4 text-sm text-[#B42318]">
          Data destinasi gagal dimuat: {loadError}. Pastikan schema MySQL sudah diterapkan.
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#EAECF0] px-5 py-4">
          <h2 className="font-bold text-[#101828]">Daftar destinasi</h2>
          <span className="rounded-full bg-[#EFF8FF] px-3 py-1 text-xs font-semibold text-[#175CD3]">
            {destinationList.length} destinasi
          </span>
        </div>
        {destinationList.length === 0 ? (
          <p className="px-5 py-8 text-sm text-[#667085]">
            Belum ada destinasi tersimpan. Tambahkan destinasi baru untuk memulai.
          </p>
        ) : (
          <ul className="divide-y divide-[#EAECF0]">
            {destinationList.map((destination) => (
              <li key={destination.id} className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-[#101828]">{destination.name}</h3>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${destination.is_active ? "bg-[#ECFDF3] text-[#027A48]" : "bg-[#F2F4F7] text-[#475467]"}`}>
                      {destination.is_active ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#667085]">{destination.category} · /{destination.slug}</p>
                  <p className="mt-1 break-words text-sm text-[#667085]">{destination.address}</p>
                  <p className="mt-2 text-sm font-medium text-[#344054]">
                    Dewasa {formatRupiah(destination.ticket_price_adult)} · Anak {formatRupiah(destination.ticket_price_child)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Link
                    href={`/dashboard/admin/destinasi/${encodeURIComponent(destination.id)}`}
                    className="rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm font-semibold text-[#344054] hover:bg-[#F9FAFB]"
                  >
                    Edit
                  </Link>
                  <DestinationDeleteButton id={destination.id} name={destination.name} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
