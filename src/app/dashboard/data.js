export const CATEGORIES = ["Semua Wisata", "Pegunungan & Air", "Pesisir & Mangrove"];

function slugify(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const RAW_DESTINATIONS = [
  {
    badge: "WISATA ALAM & PEGUNUNGAN",
    image: "https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=800&q=80",
    rating: "4.8",
    reviews: "1420 ulasan",
    title: "Agrowisata Kaligua",
    location: "Jl. Kaligua, Desa Pandansari, Kecamatan Paguyangan, Kabupaten Brebes, Jawa Tengah",
    description:
      "Agrowisata Kaligua adalah kawasan perkebunan teh peninggalan era kolonial Belanda yang…",
    price: "Rp 20.000",
    weather: ["Udara Sejuk", "Kabut Pagi", "Fasilitas Lengkap"],
    stats: { today: "845", tomorrow: "980", month: "12.400" },
    weekly: [420, 460, 380, 410, 520, 890, 940],
    monthly: [6200, 7100, 6800, 8400, 9200, 10500, 11800, 12400, 11900, 10800, 9600, 8900],
    contact: { phone: "+62 283 111 2233", email: "info@agrowisatakaligua.com", hours: "Setiap hari: 07:00 - 17:00 WIB" },
    facilities: ["WiFi Gratis", "Spot Foto", "Food Court", "Toko Souvenir"],
    facilitiesLengkap: ["Musholla", "Toilet Bersih", "Area Parkir", "Penginapan", "Kebun Teh", "Pemandu Wisata"],
  },
  {
    badge: "EKOWISATA & BAHARI",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/351a4b994d23185d6d4691b3f0b0f5da9b03c317?width=754",
    rating: "4.6",
    reviews: "840 ulasan",
    title: "Hutan Mangrove Pandansari",
    location: "Dukuh Pandansari, Desa Kaliwlingi, Kecamatan Brebes, Kabupaten Brebes, Jawa Tengah",
    description:
      "Hutan Mangrove Pandansari merupakan bukti nyata keberhasilan restorasi lingkungan oleh…",
    price: "Rp 25.000",
    weather: ["Cuaca Cerah", "Air Tenang", "Fasilitas Lengkap"],
    stats: { today: "610", tomorrow: "720", month: "9.150" },
    weekly: [280, 310, 260, 300, 380, 640, 700],
    monthly: [4200, 4600, 5100, 5800, 6200, 7100, 8200, 9150, 8700, 7900, 7100, 6400],
    contact: { phone: "+62 283 222 3344", email: "info@mangrovepandansari.com", hours: "Setiap hari: 06:00 - 18:00 WIB" },
    facilities: ["WiFi Gratis", "Spot Foto", "Perahu Wisata", "Toko Souvenir"],
    facilitiesLengkap: ["Musholla", "Toilet Bersih", "Jembatan Kayu", "Area Parkir", "Gazebo", "Security 24/7"],
  },
  {
    badge: "WISATA PETUALANGAN & AIR",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/ecd6460da6853d9e73414ad29b4a884840cf7658?width=754",
    rating: "4.7",
    reviews: "620 ulasan",
    title: "Ranto Canyon Adventure",
    location: "Dukuh Winduaji, Desa Winduaji, Kecamatan Paguyangan, Kabupaten Brebes, Jawa Tengah",
    description:
      "Bagi pencinta adrenalin, Ranto Canyon adalah destinasi petualangan yang wajib dikunjungi di…",
    price: "Rp 30.000",
    weather: ["Arus Deras", "Udara Sejuk", "Perlu Pemandu"],
    stats: { today: "390", tomorrow: "455", month: "5.800" },
    weekly: [160, 190, 150, 180, 240, 420, 460],
    monthly: [2400, 2800, 3100, 3600, 4000, 4600, 5200, 5800, 5400, 4900, 4300, 3800],
    contact: { phone: "+62 283 333 4455", email: "info@rantocanyon.com", hours: "Setiap hari: 08:00 - 16:00 WIB" },
    facilities: ["Pemandu Wisata", "Spot Foto", "Peralatan Safety", "Food Court"],
    facilitiesLengkap: ["Toilet Bersih", "Area Parkir", "Ruang Ganti", "Loker", "Security 24/7", "P3K"],
  },
  {
    badge: "WISATA PANTAI & BAHARI",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/0a8930b2b3e718ffd2fb4b221a53f8da4e882cc9?width=754",
    rating: "4.2",
    reviews: "1120 ulasan",
    title: "Pantai Randusanga Indah",
    location: "Desa Randusanga Kulon, Kecamatan Brebes, Kabupaten Brebes, Jawa Tengah 52212",
    description:
      "Pantai Randusanga Indah (Parin) adalah destinasi wisata pantai legendaris di pesisir utara Brebes.…",
    price: "Rp 10.000",
    weather: ["Cuaca Cerah", "Ombak Tenang", "Fasilitas Lengkap"],
    stats: { today: "1.245", tomorrow: "1.450", month: "18.900" },
    weekly: [420, 400, 390, 410, 700, 1250, 1450],
    monthly: [8200, 8900, 9600, 10800, 12400, 14200, 16500, 18900, 17800, 15600, 13200, 11400],
    contact: { phone: "+62 283 123 4567", email: "info@randusangaindah.com", hours: "Setiap hari: 06:00 - 18:00 WIB" },
    facilities: ["WiFi Gratis", "Spot Foto", "Food Court", "Toko Souvenir"],
    facilitiesLengkap: ["Musholla", "Toilet Bersih", "Gazebo", "Persewaan Ban", "Parkir Luas", "Area Bilas", "Area Bermain", "Security 24/7"],
  },
  {
    badge: "WISATA DANAU & AIR",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/a07e3e8aafe674d7e7c095f6b5ac5e688c3e7e97?width=753",
    rating: "4.5",
    reviews: "710 ulasan",
    title: "Eksotisme Waduk Penjalin",
    location: "Desa Winduaji, Kecamatan Paguyangan, Kabupaten Brebes, Jawa Tengah",
    description: "Waduk Penjalin merupakan sebuah bendungan luas berlatar belakang perbukitan hijau yang asri",
    price: "Rp 10.000",
    weather: ["Udara Sejuk", "Air Tenang", "Fasilitas Lengkap"],
    stats: { today: "530", tomorrow: "610", month: "8.400" },
    weekly: [240, 260, 230, 270, 340, 560, 610],
    monthly: [3800, 4200, 4600, 5200, 5800, 6600, 7400, 8400, 7900, 7100, 6300, 5600],
    contact: { phone: "+62 283 444 5566", email: "info@wadukpenjalin.com", hours: "Setiap hari: 07:00 - 17:00 WIB" },
    facilities: ["Spot Foto", "Perahu Wisata", "Food Court", "Area Camping"],
    facilitiesLengkap: ["Toilet Bersih", "Area Parkir", "Gazebo", "Warung Makan", "Dermaga", "Security 24/7"],
  },
  {
    badge: "WISATA AIR TERJUN & GEOLOGI",
    image: null,
    rating: "4.6",
    reviews: "450 ulasan",
    title: "Curug Putri Tapak Dewa",
    location: "Dukuh Padanama, Desa Mendala, Kecamatan Salem, Kabupaten Brebes, Jawa Tengah",
    description:
      "Curug Putri adalah air terjun spektakuler setinggi sekitar 35 meter yang terkenal karena formasi…",
    price: "Rp 15.000",
    weather: ["Udara Sejuk", "Jalur Trekking", "Perlu Pemandu"],
    stats: { today: "310", tomorrow: "365", month: "4.900" },
    weekly: [130, 150, 120, 140, 190, 340, 365],
    monthly: [1900, 2200, 2500, 2900, 3300, 3800, 4400, 4900, 4600, 4100, 3600, 3100],
    contact: { phone: "+62 283 555 6677", email: "info@curugputritapakdewa.com", hours: "Setiap hari: 07:00 - 16:00 WIB" },
    facilities: ["Pemandu Wisata", "Spot Foto", "Warung Makan", "Area Parkir"],
    facilitiesLengkap: ["Toilet Bersih", "Musholla", "Jalur Trekking", "Gazebo", "Papan Petunjuk", "Security 24/7"],
  },
];

function parsePrice(priceStr) {
  const digits = (priceStr || "").replace(/[^0-9]/g, "");
  return digits ? parseInt(digits, 10) : 0;
}

export const DESTINATIONS = RAW_DESTINATIONS.map((destination) => {
  const dewasa = parsePrice(destination.price);
  const anak = Math.round((dewasa * 0.6) / 1000) * 1000;
  return {
    ...destination,
    slug: slugify(destination.title),
    ticketPrices: { dewasa, anak, balita: 0 },
    vehiclePrices: [
      { value: "none", label: "Tidak membawa kendaraan", price: 0 },
      { value: "motor", label: "Motor - Rp 5.000", price: 5000 },
      { value: "mobil", label: "Mobil - Rp 10.000", price: 10000 },
    ],
  };
});

export function getDestinationBySlug(slug) {
  return DESTINATIONS.find((destination) => destination.slug === slug);
}
