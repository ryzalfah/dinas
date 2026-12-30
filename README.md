# Jelajah Brebes

Aplikasi informasi destinasi wisata dan layanan tiket Kabupaten Brebes. Aplikasi menggunakan Next.js, MySQL, Better Auth, dan penyimpanan foto pada disk server.

## Fitur

- Katalog dan detail destinasi, harga tiket, fasilitas, kontak, dan tautan media sosial.
- Login email/kata sandi, opsi Google OAuth, profil, dan permintaan reset kata sandi melalui SMTP.
- Pemesanan tiket QRIS, riwayat/status pembayaran, dan tiket dengan kode QR.
- Pengelolaan destinasi, QRIS per destinasi, konfirmasi pembayaran manual, serta verifikasi tiket maksimal dua kali.
- Pencatatan dan impor data pengunjung, laporan Excel, dan prediksi pengunjung.

## Teknologi

| Komponen | Teknologi |
|---|---|
| Framework | Next.js 16, React 19 |
| Styling | Tailwind CSS 4 |
| Autentikasi | Better Auth |
| Database | MySQL 8 |
| Foto | File WebP pada disk server |
| Pembayaran | QRIS GoPay statis dengan notifikasi Android |
| QR dan spreadsheet | ZXing, qrcode, SheetJS |
| Prediksi pengunjung | Random Forest |

## Persyaratan dan setup lokal

- Node.js versi 20.9 atau lebih baru.
- MySQL 8 dan npm.
- Kredensial SMTP untuk reset kata sandi; konfigurasi Google OAuth opsional.

1. Buat database MySQL dan pengguna database dengan hak akses hanya pada database aplikasi.
2. Impor `mysql/schema.sql` ke database tersebut.
3. Salin `.env.example` sebagai `.env.local`, lalu isi kredensial MySQL dan `BETTER_AUTH_SECRET`.
4. Pasang dependensi dan jalankan aplikasi:

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Jangan menyimpan rahasia di Git atau mengirimkannya melalui chat. Setelah mendaftar akun pertama, tetapkan super admin melalui SQL dengan alamat email yang benar:

```sql
UPDATE `user` SET `role` = 'super_admin' WHERE `email` = 'admin@example.gov';
```

## Konfigurasi produksi/cPanel

- Atur variabel dari antarmuka environment aplikasi Node.js di cPanel. Jangan mengunggah `.env.local`.
- Atur `BETTER_AUTH_URL` dan `NEXT_PUBLIC_SITE_URL` ke origin HTTPS domain produksi.
- Domain kanonis aplikasi adalah `https://www.jelajahbrebes.my.id`; domain tanpa `www` dialihkan ke domain kanonis.
- Bila Google OAuth digunakan, tambahkan redirect URI `https://DOMAIN_ANDA/api/auth/callback/google` di Google Cloud Console.
- Atur `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, dan `SMTP_FROM` untuk email reset kata sandi.
- Arahkan `UPLOAD_DIR` ke direktori persisten yang dapat ditulis aplikasi dan berada di luar `public_html`. Backup direktori ini bersama database.
- Siapkan `GOPAY_STATIC_WEBHOOK_SECRET` dengan nilai acak minimal 32 karakter. Atur sumber notifikasi Android dan daftar paket/judul bila diperlukan.
- Pastikan versi Node.js, mode menjalankan Next.js, dan batas resource hosting cPanel sesuai kebutuhan Next.js 16.
- Jalankan `npm run build`, lalu jalankan aplikasi menggunakan perintah start yang disediakan Setup Node.js App cPanel.

## Variabel lingkungan

Gunakan `.env.example` sebagai daftar variabel tanpa nilai rahasia.

| Kelompok | Variabel |
|---|---|
| MySQL | `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_CONNECTION_LIMIT` |
| Auth | `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_SITE_URL` |
| OAuth opsional | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` |
| Email reset kata sandi | `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` |
| File upload | `UPLOAD_DIR` |
| Pembayaran QRIS | `GOPAY_PAYMENT_MODE`, `GOPAY_STATIC_WEBHOOK_SECRET`, `GOPAY_NOTIFICATION_PACKAGES`, `GOPAY_NOTIFICATION_TITLES` |

## Perintah pengembangan

```powershell
npm run dev
npm run lint
npm run build
npm run start
```

## Struktur penting

```text
mysql/schema.sql                 Skema awal MySQL
src/app/                         Halaman, server actions, dan API
src/lib/auth.js                  Konfigurasi Better Auth
src/lib/mysql.js                 Pool koneksi dan transaksi MySQL
src/lib/ticket-service.js        Transaksi pembayaran dan validasi tiket
src/app/api/uploads/             Upload dan penyajian foto WebP
```

## Dokumen serah-terima

Panduan instalasi, fitur, konfigurasi cPanel, serta checklist migrasi tersedia pada [Dokumentasi Jelajah Brebes](DOKUMENTASI_JELAJAH_BREBES.docx). Dokumen menandai tahapan yang belum diuji pada database produksi.

## Catatan migrasi dan operasional

- Migrasi kode dan skema masih perlu divalidasi terhadap database MySQL target sebelum produksi. Jangan hapus layanan sumber atau datanya sebelum backup, pemindahan data, dan rekonsiliasi berhasil.
- Hash kata sandi dari penyedia autentikasi lama tidak dapat dipakai langsung oleh Better Auth. Pengguna lama perlu mengatur kata sandi baru atau masuk menggunakan Google OAuth setelah akun dan email mereka dimigrasikan.
- Host gambar lama masih diizinkan sementara karena data destinasi yang belum dimigrasikan mungkin masih memakai URL foto publik lama. Hapus aturan tersebut dari `next.config.mjs` setelah semua foto dipindahkan dan URL di MySQL sudah diperbarui.
- Data QRIS harus dikonfigurasi untuk setiap destinasi. Uji pembayaran dan notifikasi end-to-end dengan nominal kecil sebelum dibuka ke publik.
- Foto yang disimpan di disk lokal cPanel dapat hilang jika direktori tidak persisten saat deploy. Pastikan backup dan restore file diuji.
- Gunakan HTTPS, backup MySQL terjadwal, akun database dengan hak minimum, dan jangan pernah mencetak secret atau password ke log.
# dinas
# dinas
