import Link from "next/link";
import DestinationForm from "../../destination-form";

export default function AddDestinationPage() {
  return (
    <div>
      <Link href="/dashboard/admin/destinasi" className="text-sm font-semibold text-[#007595] hover:underline">
        ← Kembali ke daftar destinasi
      </Link>
      <div className="mb-6 mt-5">
        <h1 className="text-3xl font-bold text-[#101828]">Tambah destinasi</h1>
        <p className="mt-2 text-sm text-[#667085]">Lengkapi informasi destinasi wisata yang baru.</p>
      </div>
      <DestinationForm />
    </div>
  );
}
