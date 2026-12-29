"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  SparkleIcon,
  SearchIcon,
  StarIcon,
  PinIcon,
  ArrowRightIcon,
} from "./icons";
import SiteNav from "./site-nav";
import SiteFooter from "./site-footer";

function normalizeSearchText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("id-ID")
    .trim();
}

function DestinationCard({ destination, onOpen, onOrder }) {
  return (
    <div className="flex flex-col rounded-3xl border border-[#EFE9DF] bg-white shadow-[0_1px_3px_0_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] overflow-hidden">
      <div className="relative h-52 shrink-0 bg-[#EFE9DF]">
        {destination.image ? (
          <Image
            src={destination.image}
            alt={destination.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center px-4 text-[#2F3E46]">{destination.title}</div>
        )}
        <span className="absolute left-4 top-4 rounded-lg bg-[#DDA15E] px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-2px_rgba(0,0,0,0.1)]">
          {destination.badge}
        </span>
      </div>
      <div className="flex flex-1 flex-col justify-between p-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5">
            <StarIcon />
            <span className="text-sm font-bold text-[#3E515B]">
              {destination.rating ?? "Belum ada rating"}
            </span>
            {destination.reviews && <span className="text-xs text-[#99A1AF]">({destination.reviews})</span>}
          </div>
          <h3 className="font-[family-name:var(--font-libre)] text-xl font-bold leading-tight text-[#2F3E46]">
            {destination.title}
          </h3>
          <div className="flex items-start gap-1">
            <PinIcon />
            <span className="text-xs text-[#6A7282]">{destination.location}</span>
          </div>
          <p className="text-sm leading-relaxed text-[#5D7784]">{destination.description}</p>
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-[#FAF8F6] pt-4">
          <div className="flex flex-col gap-1">
            <span className="font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-wider text-[#99A1AF]">
              Tiket Masuk
            </span>
            <span className="font-[family-name:var(--font-jetbrains)] text-xs font-bold text-[#2F3E46]">
              {destination.price}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => onOpen(destination)} className="flex items-center gap-1 text-xs font-bold text-[#42635B]">
              Buka Halaman
              <ArrowRightIcon />
            </button>
            <button
              onClick={() => onOrder(destination)}
              className="rounded-lg bg-[#0092B8] px-3 py-1.5 text-xs font-bold text-white"
            >
              Pesan Tiket
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DestinationCatalog({ destinations, loadError = null }) {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState("Semua Wisata");
  const [searchQuery, setSearchQuery] = useState("");

  const categories = useMemo(
    () => ["Semua Wisata", ...new Set(destinations.map((destination) => destination.category))],
    [destinations]
  );

  const filteredDestinations = useMemo(() => {
    const query = normalizeSearchText(searchQuery);
    return destinations.filter((destination) => {
      const matchesCategory =
        query.length > 0
          || activeCategory === "Semua Wisata"
          || destination.category === activeCategory;
      if (!matchesCategory) return false;
      if (!query) return true;

      const searchableText = normalizeSearchText([
        destination.title,
        destination.location,
        destination.category,
        destination.badge,
        destination.description,
        ...(destination.facilities ?? []),
      ].join(" "));
      return searchableText.includes(query);
    });
  }, [activeCategory, destinations, searchQuery]);

  const openDestination = (destination) => {
    router.push(`/dashboard/destinasi/${destination.slug}`);
  };

  const orderTicket = (destination) => {
    router.push(`/dashboard/destinasi/${destination.slug}/tiket`);
  };

  return (
    <div className="flex flex-1 flex-col bg-[#F8F5F2] font-[family-name:var(--font-inter)]">
      <SiteNav />

      <section className="relative overflow-hidden bg-[linear-gradient(135deg,#ECFEFF_0%,#EFF6FF_100%)] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="pointer-events-none absolute right-0 top-0 h-80 w-80 rounded-full bg-[#DDA15E1A] blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-12 h-96 w-96 rounded-full bg-[#84A98C26] blur-3xl" />
        <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="flex flex-col items-start gap-6 lg:col-span-7">
            <div className="flex items-center gap-2 rounded-full border border-white/5 bg-[#3641531A] px-3.5 py-1.5 backdrop-blur-sm">
              <SparkleIcon />
              <span className="text-xs font-bold text-[#364153]">Pariwisata Jawa Tengah, Indonesia</span>
            </div>
            <h1 className="font-[family-name:var(--font-libre)] text-4xl font-bold leading-tight tracking-tight bg-[linear-gradient(90deg,#0092B8_0%,#1C398E_100%)] bg-clip-text text-transparent">
              Jelajahi Destinasi Wisata
              <br />
              Brebes
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#364153E6]">
              Temukan wisata Brebes yang sesuai untuk Anda, dari agrowisata dan kawasan mangrove hingga pantai,
              waduk, dan wisata petualangan.
            </p>
          </div>

          <div className="rounded-2xl border border-[#EFE9DF] bg-white p-5 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1),0_8px_10px_-6px_rgba(0,0,0,0.1)] sm:p-8 lg:col-span-5">
            <h3 className="font-[family-name:var(--font-libre)] text-lg font-bold text-[#2F3E46]">
              Cari Destinasi Wisata
            </h3>
            <div className="relative mt-5">
              <span className="absolute left-4 top-1/2 -translate-y-1/2">
                <SearchIcon />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => {
                  const query = event.target.value;
                  setSearchQuery(query);
                  if (query.trim()) setActiveCategory("Semua Wisata");
                }}
                aria-label="Cari nama, lokasi, kategori, atau fasilitas destinasi"
                placeholder="Ketik: 'Kaligua', 'Pantai', dll..."
                className="w-full rounded-xl border border-[#EFE9DF] bg-[#F8F5F2] py-3.5 pl-11 pr-4 text-sm text-[#364153] placeholder:text-[#99A1AF] outline-none focus:border-[#0092B8]"
              />
            </div>
            <div className="mt-5 flex flex-col gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#99A1AF]">
                {searchQuery.trim()
                  ? `${filteredDestinations.length} destinasi ditemukan`
                  : "Cari berdasarkan nama, lokasi, kategori, atau fasilitas"}
              </span>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="w-fit text-xs font-semibold text-[#007595] hover:underline"
                >
                  Hapus pencarian
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="destinasi" className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="flex flex-col gap-4 border-b border-[#EFE9DF] pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-[family-name:var(--font-libre)] text-2xl font-bold tracking-tight text-[#2F3E46]">
              Daftar Destinasi Pilihan
            </h2>
            <p className="text-sm text-[#99A1AF]">
              Jelajahi keindahan tersembunyi Brebes berdasarkan kategori minat Anda.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-[#EFE9DF] p-1.5">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold whitespace-nowrap ${
                  activeCategory === category
                    ? "bg-white text-[#243036] shadow-[0_1px_3px_0_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)]"
                    : "text-[#6A7282]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {loadError ? (
          <div role="alert" className="mt-8 rounded-2xl border border-[#FDA29B] bg-[#FEF3F2] px-6 py-6 text-sm text-[#B42318]">
            {loadError}
          </div>
        ) : filteredDestinations.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDestinations.map((destination) => (
              <DestinationCard key={destination.slug} destination={destination} onOpen={openDestination} onOrder={orderTicket} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-[#EFE9DF] bg-white/60 px-6 py-16 text-center">
            <p className="text-sm font-medium text-[#5D7784]">
              {destinations.length === 0
                ? "Belum ada destinasi aktif. Silakan kembali lagi nanti."
                : `Wisata "${searchQuery}" tidak ditemukan. Coba kata kunci atau kategori lain.`}
            </p>
          </div>
        )}
      </section>

      <SiteFooter />
    </div>
  );
}
