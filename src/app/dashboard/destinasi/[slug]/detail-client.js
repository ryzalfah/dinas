"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  FacebookIcon,
  InstagramIcon,
  StarIcon,
  TikTokIcon,
} from "../../icons";
import SiteNav from "../../site-nav";
import SiteFooter from "../../site-footer";

const FACILITY_STYLES = [
  { bg: "#EFF6FF", fg: "#155DFC" },
  { bg: "#F0FDF4", fg: "#00A63E" },
  { bg: "#FFF7ED", fg: "#F54900" },
  { bg: "#FAF5FF", fg: "#9810FA" },
];
const WEEKDAYS_SHORT = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];
const SOCIAL_PLATFORM_DETAILS = {
  facebook: { label: "Facebook", Icon: FacebookIcon },
  instagram: { label: "Instagram", Icon: InstagramIcon },
  tiktok: { label: "TikTok", Icon: TikTokIcon },
};

function formatVisitorCount(value) {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function getPredictionDate(dateString) {
  return new Date(`${dateString}T00:00:00.000Z`);
}

function formatPredictionDate(dateString) {
  const date = getPredictionDate(dateString);
  return `${WEEKDAYS_SHORT[date.getUTCDay()]}, ${date.getUTCDate()} ${MONTHS_SHORT[date.getUTCMonth()]}`;
}

function VisitorForecastChart({ predictions }) {
  const width = 720;
  const height = 300;
  const plot = { left: 58, right: 16, top: 28, bottom: 58 };
  const plotWidth = width - plot.left - plot.right;
  const plotHeight = height - plot.top - plot.bottom;
  const maximum = Math.max(1, ...predictions.map(({ visitor_count }) => visitor_count));
  const step = plotWidth / predictions.length;

  return (
    <div className="mt-8 overflow-x-auto rounded-xl border border-[#EAECF0] bg-[#FCFCFD] p-3 sm:p-5">
      <h3 className="mb-3 text-left text-sm font-semibold text-[#344054]">
        Grafik prediksi per hari
      </h3>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Grafik prediksi jumlah pengunjung selama tujuh hari"
        className="min-w-[620px] w-full"
      >
        {[0, 1, 2, 3].map((tick) => {
          const value = (maximum * tick) / 3;
          const y = plot.top + plotHeight - (plotHeight * tick) / 3;
          return (
            <g key={tick}>
              <line
                x1={plot.left}
                y1={y}
                x2={width - plot.right}
                y2={y}
                stroke="#EAECF0"
                strokeDasharray={tick === 0 ? undefined : "4 4"}
              />
              <text
                x={plot.left - 10}
                y={y + 4}
                textAnchor="end"
                fill="#667085"
                fontSize="11"
              >
                {formatVisitorCount(Math.round(value))}
              </text>
            </g>
          );
        })}
        {predictions.map((prediction, index) => {
          const barHeight = (prediction.visitor_count / maximum) * plotHeight;
          const x = plot.left + step * index + step * 0.22;
          const barWidth = step * 0.56;
          const y = plot.top + plotHeight - barHeight;
          const date = getPredictionDate(prediction.date);
          const dateLabel = `${WEEKDAYS_SHORT[date.getUTCDay()]} ${date.getUTCDate()}`;

          return (
            <g key={prediction.date}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={Math.max(barHeight, 1)}
                rx="5"
                fill="#0092B8"
              />
              <text
                x={x + barWidth / 2}
                y={Math.max(y - 8, plot.top - 8)}
                textAnchor="middle"
                fill="#344054"
                fontSize="11"
                fontWeight="600"
              >
                {formatVisitorCount(prediction.visitor_count)}
              </text>
              <text
                x={x + barWidth / 2}
                y={height - 24}
                textAnchor="middle"
                fill="#667085"
                fontSize="11"
              >
                {dateLabel}
              </text>
            </g>
          );
        })}
        <text
          x={plot.left}
          y={height - 5}
          fill="#667085"
          fontSize="10"
        >
          Tanggal
        </text>
      </svg>
    </div>
  );
}

function VisitorForecast({ result }) {
  const predictions = result?.predictions ?? [];

  return (
    <section className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mx-auto w-full max-w-7xl rounded-2xl border border-[#D1E9FF] bg-white p-5 shadow-sm sm:p-8">
        <div className="text-center">
          <span className="rounded-full bg-[#CEFAFE] px-4 py-2 text-sm font-medium text-[#007595]">
            Prediksi Random Forest
          </span>
          <h2 className="mt-4 font-[family-name:var(--font-libre)] text-2xl font-bold text-[#101828] sm:text-3xl">
            Prediksi Jumlah Pengunjung 7 Hari
          </h2>
          {result?.historyDays && (
            <p className="mt-2 text-sm text-[#667085]">
              Dihitung dari {result.historyDays} hari data historis; periode prediksi dimulai setelah tanggal terakhir data.
            </p>
          )}
          {result?.evaluation && (
            <p className="mt-3 text-xs text-[#667085]">
              Evaluasi backtesting {result.evaluation.days} hari terakhir: MAE {formatVisitorCount(result.evaluation.mae)} pengunjung, RMSE {formatVisitorCount(result.evaluation.rmse)} pengunjung.
            </p>
          )}
        </div>

        {result?.message ? (
          <p role="status" className="mx-auto mt-6 max-w-2xl rounded-xl bg-[#FFFAEB] px-4 py-3 text-center text-sm text-[#B54708]">
            {result.message}
          </p>
        ) : (
          <>
            {predictions.length > 0 && (
              <VisitorForecastChart predictions={predictions} />
            )}
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {predictions.map((prediction) => (
                <div key={prediction.date} className="rounded-xl bg-[#F0FDFF] p-4 text-center">
                  <p className="text-xs font-medium text-[#667085]">
                    {formatPredictionDate(prediction.date)}
                  </p>
                  <p className="mt-2 text-xl font-bold text-[#007595]">
                    {formatVisitorCount(prediction.visitor_count)}
                  </p>
                  <p className="text-xs text-[#667085]">pengunjung</p>
                </div>
              ))}
            </div>
            <p className="mt-5 text-center text-xs text-[#667085]">
              Hasil adalah estimasi berdasarkan pola pada data historis, bukan jaminan jumlah aktual.
            </p>
          </>
        )}
      </div>
    </section>
  );
}

export default function DestinationDetailPage({ destination, forecastResult }) {
  const router = useRouter();

  if (!destination) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-[#F8F5F2] py-24 text-center">
        <p className="text-lg font-semibold text-[#2F3E46]">Wisata tidak ditemukan.</p>
        <button
          onClick={() => router.push("/dashboard")}
          className="rounded-lg bg-[#0092B8] px-6 py-2.5 text-sm font-semibold text-white"
        >
          Kembali ke Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col bg-white font-[family-name:var(--font-inter)]">
      <SiteNav ticketHref={`/dashboard/destinasi/${destination.slug}/tiket`} />

      <section className="bg-[linear-gradient(180deg,#ECFEFF_0%,#EFF6FF_100%)] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center">
          <div className="flex flex-col gap-6">
            <h1 className="font-[family-name:var(--font-libre)] text-3xl font-bold leading-tight text-[#0092B8] sm:text-4xl">
              Selamat Datang di
              <br />
              <span className="text-[#1C398E]">{destination.title}</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#364153]">{destination.description}</p>
            <p className="text-sm font-medium text-[#007595]">{destination.category}</p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => router.push(`/dashboard/destinasi/${destination.slug}/tiket`)}
                className="rounded-xl bg-[#0092B8] px-6 py-3.5 text-sm font-medium text-white shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1),0_4px_6px_-4px_rgba(0,0,0,0.1)]">
                Pesan Tiket Sekarang
              </button>
            </div>
          </div>

          <div className="relative">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)]">
              {destination.image ? (
                <Image
                  src={destination.image}
                  alt={destination.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#EFE9DF] text-[#2F3E46]">
                  {destination.title}
                </div>
              )}
            </div>
            {destination.rating ? (
              <div className="absolute -bottom-5 left-3 rounded-2xl bg-white px-4 py-3 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1),0_8px_10px_-6px_rgba(0,0,0,0.1)] sm:-bottom-6 sm:left-6 sm:px-6 sm:py-4">
                <p className="text-xs text-[#4A5565]">Rating Pengunjung</p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-2xl font-bold text-[#F0B100]">{destination.rating}</span>
                  <span className="flex items-center gap-0.5 text-[#F0B100]">
                    {Array.from({ length: 5 }).map((_, index) => <StarIcon key={index} />)}
                  </span>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <VisitorForecast result={forecastResult} />

      <section className="bg-[#F9FAFB] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-3 text-center">
          <h2 className="font-[family-name:var(--font-libre)] text-2xl font-bold text-[#101828] sm:text-3xl">
            Informasi Wisata
          </h2>
          <p className="text-sm text-[#4A5565]">Semua yang perlu Anda ketahui sebelum berkunjung</p>
        </div>

        <div className="mx-auto mt-10 grid w-full max-w-7xl grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl bg-white p-5 shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1),0_4px_6px_-4px_rgba(0,0,0,0.1)] sm:p-8">
            <h3 className="text-xl font-bold text-[#101828]">Kontak & Lokasi</h3>
            <div className="mt-6 flex flex-col gap-5">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#155DFC]">
                  ⚲
                </span>
                <div>
                  <p className="font-semibold text-[#101828]">Alamat</p>
                  <p className="text-sm text-[#4A5565]">{destination.location}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#00A63E]">
                  ☎
                </span>
                <div>
                  <p className="font-semibold text-[#101828]">Telepon</p>
                  <p className="text-sm text-[#4A5565]">{destination.contact.phone}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F3E8FF] text-[#9810FA]">
                  ✉
                </span>
                <div>
                  <p className="font-semibold text-[#101828]">Email</p>
                  <p className="text-sm text-[#4A5565]">{destination.contact.email}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FFEDD4] text-[#F54900]">
                  ⏱
                </span>
                <div>
                  <p className="font-semibold text-[#101828]">Jam Operasional</p>
                  <p className="text-sm text-[#4A5565]">{destination.contact.hours}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1),0_4px_6px_-4px_rgba(0,0,0,0.1)] sm:p-8">
            <h3 className="text-xl font-bold text-[#101828]">Fasilitas</h3>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {destination.facilities.map((facility, index) => {
                const style = FACILITY_STYLES[index % FACILITY_STYLES.length];
                return (
                  <div
                    key={facility}
                    className="flex items-center gap-3 rounded-xl p-3"
                    style={{ background: style.bg }}
                  >
                    <span className="h-2 w-2 rounded-full" style={{ background: style.fg }} />
                    <span className="text-sm text-[#364153]">{facility}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {destination.images?.length > 0 && (
          <div className="mx-auto mt-6 w-full max-w-7xl rounded-2xl bg-white p-5 shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1),0_4px_6px_-4px_rgba(0,0,0,0.1)] sm:p-8">
            <h3 className="text-xl font-bold text-[#101828]">Galeri Foto</h3>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {destination.images.map((image, index) => (
                <div key={`${image}-${index}`} className="relative aspect-square overflow-hidden rounded-xl bg-[#EFE9DF]">
                  <Image
                    src={image}
                    alt={`${destination.title} - foto ${index + 1}`}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {destination.socialLinks?.length > 0 && (
          <div className="mx-auto mt-6 w-full max-w-7xl rounded-2xl bg-white p-5 shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1),0_4px_6px_-4px_rgba(0,0,0,0.1)] sm:p-8">
            <h3 className="text-xl font-bold text-[#101828]">
              Ikuti {destination.title} di Media Sosial
            </h3>
            <div className="mt-4 flex flex-wrap gap-3">
              {destination.socialLinks.map(({ platform, url }) => {
                const social = SOCIAL_PLATFORM_DETAILS[platform];
                if (!social) return null;
                const Icon = social.Icon;

                return (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Buka akun ${social.label} ${destination.title}`}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#1447E6] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#003178] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003178]"
                  >
                    <Icon />
                    {social.label}
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </section>

      <SiteFooter
        contactItems={[
          destination.location,
          destination.contact.phone,
          destination.contact.email,
        ]}
      />
    </div>
  );
}
