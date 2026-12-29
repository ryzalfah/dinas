<<<<<<< HEAD
Ini adalah proyek [Next.js](https://nextjs.org) yang dibuat menggunakan [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Memulai

Jalankan server pengembangan terlebih dahulu:

```bash
npm run dev
# atau
yarn dev
# atau
pnpm dev
# atau
bun dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser untuk melihat aplikasi.

Anda dapat mulai mengedit halaman dengan mengubah `app/page.js`. Halaman akan diperbarui otomatis saat berkas tersebut disimpan.

Proyek ini menggunakan [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) untuk mengoptimalkan dan memuat [Geist](https://vercel.com/font), keluarga font baru dari Vercel.

## Komponen header dan footer

Header navigasi bersama berada di `src/app/dashboard/site-nav.js`, sedangkan footer bersama berada di `src/app/dashboard/site-footer.js`. Untuk mengubah tampilan, logo, atau tautan navigasi, edit berkas header tersebut; untuk mengubah deskripsi, kontak umum, ikon sosial, atau hak cipta, edit berkas footer tersebut. Halaman detail destinasi dan pemesanan tiket mengirimkan informasi kontak destinasi ke komponen footer, sementara halaman lain menggunakan kontak bawaan.

## Autentikasi Supabase

Autentikasi menggunakan Supabase Auth untuk pendaftaran dan masuk dengan email/kata sandi, Google OAuth, serta pengelolaan sesi.

Untuk proyek Supabase baru, jalankan setiap berkas SQL berikut secara berurutan di SQL Editor Supabase:

1. `supabase/admin-destinations.sql` — tabel destinasi, kolom tautan media sosial, tabel jumlah pengunjung, kebijakan akses, dan penyimpanan gambar destinasi.
2. `supabase/visitor-counts.sql` — kolom data impor laporan pengunjung dan kebijakan jumlah pengunjung.
3. `supabase/avatar-storage.sql` — bucket foto profil dan kebijakan penyimpanan per pengguna.
4. `supabase/ticket-payments.sql` — pesanan tiket, kebijakan akses pembayaran, dan fungsi verifikasi tiket.
5. `supabase/ticket-payments-static-qris.sql` — catatan notifikasi QRIS statis dan nominal pembayaran aktif yang unik.
6. `supabase/ticket-payments-admin-controls.sql` — pengaturan QRIS privat per destinasi dan konfirmasi pembayaran manual yang tercatat.

Jalankan seluruh isi setiap berkas sebagai kueri terpisah. Skrip untuk proyek baru sudah menyertakan kebijakan akses admin, sehingga `admin-roles.sql` hanya diperlukan untuk memperbarui proyek lama yang belum memiliki kebijakan tersebut. `ticket-verification-limits.sql` digunakan pada proyek lama yang konfigurasi pembayaran tiketnya dibuat sebelum batas dua kali pemindaian diterapkan; pada proyek baru, pengaturan ini sudah tersedia di `ticket-payments.sql`. Skrip-skrip tersebut membuat skema dan kebijakan, tetapi tidak menyalin data dari proyek Supabase lain.

1. Salin `.env.example` menjadi `.env.local`.
2. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` menggunakan nilai dari proyek Supabase Anda.
3. Di Supabase Authentication > URL Configuration, atur Site URL ke alamat dasar aplikasi dan tambahkan URL callback aplikasi yang tepat di Redirect URLs. Untuk pengembangan lokal, gunakan port yang ditampilkan oleh `npm run dev` (misalnya `http://localhost:3000/auth/callback` atau `http://localhost:3012/auth/callback`). Sebelum deployment, tambahkan URL `/auth/callback` dari situs yang sudah di-deploy.
4. Di Google Cloud Console, buat klien OAuth aplikasi Web dan tambahkan `https://<your-project-ref>.supabase.co/auth/v1/callback` sebagai URI pengalihan yang diizinkan. Ini adalah URL callback Supabase, bukan URL aplikasi Anda.
5. Di Supabase Authentication > Sign In / Providers > Google, aktifkan Google dan masukkan client ID serta client secret OAuth dari Google. Simpan pengaturan provider.
6. Mulai ulang server pengembangan setelah mengubah `.env.local`. Tombol Google kemudian akan mengarahkan pengguna ke Google, mengembalikannya ke `/auth/callback`, membuat sesi Supabase, lalu mengirim pengguna ke halaman dashboard yang sebelumnya diminta.

Pendaftaran menyimpan nama pengguna di metadata pengguna Supabase Auth. Halaman terlindungi `/dashboard/profile` memungkinkan pengguna yang sudah masuk mengubah nama, nomor telepon, alamat, kota, dan bio. Email dan tanggal pembuatan akun ditampilkan sebagai informasi baca-saja.

Foto profil disimpan di Supabase Storage:

Untuk proyek baru, jalankan `supabase/avatar-storage.sql` seperti dijelaskan di atas. Skrip ini membuat bucket publik `avatars` dengan batas ukuran 2 MB untuk berkas JPEG, PNG, dan WebP, serta membatasi unggahan dan penggantian berkas ke folder masing-masing pengguna.

Detail profil disimpan di metadata pengguna Supabase Auth. Pemesanan tiket dan riwayat pembelian juga memerlukan pengguna Supabase yang sudah masuk.

## Dashboard admin destinasi

Halaman `/dashboard/admin` memungkinkan administrator membuat, mengedit, dan menghapus baris di `public.destinations`. Jalankan `supabase/admin-destinations.sql` di SQL Editor Supabase untuk membuat tabel (jika belum ada), mengaktifkan Row Level Security, dan menambahkan kebijakan akses. Skrip ini tidak menambahkan contoh destinasi; buat data destinasi melalui dashboard admin.

Katalog publik `/dashboard`, halaman detail destinasi, dan halaman tiket membaca destinasi aktif dari Supabase. Destinasi aktif yang baru dibuat atau diedit akan muncul di katalog publik; destinasi nonaktif disembunyikan.

Tetapkan super admin pertama secara manual dari Supabase Dashboard > Authentication > Users: buka akun, edit **Raw App Metadata**, lalu isi:

```json
{
  "role": "super_admin"
}
```

Di `.env.local`, atur `SUPABASE_SERVICE_ROLE_KEY` dengan service role key dari Supabase Project Settings > API Keys. Kunci ini hanya digunakan di server untuk Supabase Auth Admin API; jangan pernah mengeksposnya dengan awalan `NEXT_PUBLIC_` atau mengirimkannya ke repositori. Mulai ulang aplikasi setelah mengaturnya. Super admin kemudian dapat menetapkan peran `Pengguna`, `Admin`, atau `Super admin` dari halaman admin. Admin dapat menambah, mengedit, dan menghapus destinasi serta mengelola data pengunjung; hanya super admin yang dapat mengelola peran. Halaman ini mencegah perubahan peran akun sendiri dan penghapusan super admin terakhir. Pengguna yang perannya diubah harus keluar lalu masuk kembali agar token akses yang diperbarui berlaku.

Jangan menyimpan peran di metadata yang dapat diedit pengguna. Izin aplikasi menggunakan `app_metadata.role`, sedangkan kebijakan database secara terpisah melindungi data destinasi dan pengunjung. Untuk proyek Supabase yang sudah ada, jalankan `supabase/admin-roles.sql` di SQL Editor agar peran `admin` dan `super_admin` dapat menggunakan operasi destinasi, jumlah pengunjung, dan gambar. Berkas setup lengkap juga menyertakan kebijakan ini untuk instalasi baru.

Foto destinasi diunggah sebagai berkas JPEG, PNG, atau WebP (maksimal 5 MB per berkas dan 20 foto per destinasi) ke bucket Storage publik `destination-images`. Foto pertama digunakan sebagai sampul, dan semua foto ditampilkan di galeri halaman detail. Admin juga dapat mengatur harga parkir motor, mobil, bus, dan sepeda serta tautan Facebook, Instagram, dan TikTok secara opsional untuk setiap destinasi. Tautan media sosial yang diisi akan tampil di halaman detail destinasi. Setup SQL admin membuat bucket, menambahkan kolom `image_urls`, `vehicle_prices`, `facebook_url`, `instagram_url`, dan `tiktok_url`, serta membatasi pengunggahan, pembaruan, dan penghapusan ke admin di folder pengguna masing-masing. Untuk proyek yang sudah ada, jalankan `supabase/admin-destinations.sql` versi terbaru di SQL Editor agar kolom media sosial tersedia.

Admin dapat memasukkan jumlah pengunjung harian untuk satu destinasi secara manual atau mengimpor riwayat pengunjung harian dari berkas Excel melalui dashboard admin. Input manual menerima satu tanggal dan jumlah bilangan bulat nonnegatif; menyimpan pasangan destinasi/tanggal yang sudah ada akan memperbarui nilainya. Importir menerima sheet standar dengan kolom `tanggal` dan `jumlah_pengunjung`, atau sheet pendapatan destinasi bulanan dengan header `TANGGAL` dan `JMLH YANG TERJUAL`. Untuk format kedua, jumlah tiket terjual digunakan sebagai perkiraan jumlah pengunjung. Diperlukan minimal 30 tanggal valid dengan jumlah bilangan bulat nonnegatif; tanggal yang tidak tercatat diperbolehkan. Data untuk tanggal yang sama akan diganti saat impor. Halaman detail destinasi menggunakan model regresi Random Forest dengan bootstrap dan fitur lag rekursif tujuh hari untuk memperkirakan jumlah pengunjung selama tujuh hari setelah tanggal terakhir dalam riwayat yang diunggah. Halaman detail juga menampilkan MAE dan RMSE dari pengujian backtesting tujuh hari. Prediksi merupakan perkiraan berdasarkan data historis yang diimpor.

Tombol unduh di dashboard admin membuat workbook laporan harian 2026 kosong dengan sheet per bulan dan format laporan berkelompok `TANGGAL` / `JMLH YANG TERJUAL` seperti pada templat yang disediakan, tanpa judul khusus destinasi. Isi kolom `JMLH YANG TERJUAL`, lalu impor workbook untuk destinasi yang sesuai.

## Pembayaran dan verifikasi tiket

Pesanan tiket dibuat di Supabase. Server menghitung ulang total berdasarkan harga destinasi dan kendaraan, sehingga nominal pembayaran tidak diambil dari input klien. Terapkan `supabase/ticket-payments.sql` di SQL Editor Supabase.

### QRIS statis dengan penerusan notifikasi Android

Atur `GOPAY_PAYMENT_MODE=static-notification` dan isi `GOPAY_STATIC_WEBHOOK_SECRET` dengan secret acak minimal 32 karakter. Di **Admin → Destinasi → Edit**, masukkan payload QRIS statis GoPay Merchant milik setiap destinasi. Payload disimpan di tabel privat, bukan tabel destinasi yang dapat dibaca publik. Server memvalidasi CRC payload, mengubah metode inisiasi menjadi dinamis, memasukkan nominal pembayaran yang tepat, lalu menghitung ulang CRC. Setiap pesanan mode statis mendapat kode unik acak Rp 100–999, kedaluwarsa dalam 15 menit, dan nominal yang tidak berbenturan dengan pesanan mode statis aktif lainnya. Destinasi yang belum memiliki payload tersimpan tidak dapat menerima pembayaran tiket dalam mode ini. Terapkan `supabase/ticket-payments-static-qris.sql` dan `supabase/ticket-payments-admin-controls.sql` setelah `supabase/ticket-payments.sql`.

Atur MacroDroid agar mengirim JSON melalui metode POST ke `https://<your-domain>/api/payments/gopay/android-notification` dengan header `x-webhook-secret` dan isi yang memuat `notificationText`, `notificationTitle`, `notificationPackage`, serta `notificationId` yang unik. Jika tersedia, gunakan ID stabil dari pemicu notifikasi. Jika ID notifikasi Android digunakan ulang atau tidak tersedia, buat nilai unik yang memuat paket aplikasi, waktu notifikasi diterima, dan hash teks notifikasi. Jangan gunakan ulang ID untuk notifikasi yang berbeda.

Contoh penyiapan MacroDroid:

1. Buat pemicu **Notification**.
2. Pilih aplikasi GoPay Merchant, DANA, atau aplikasi merchant yang notifikasinya diketahui menampilkan pembayaran QRIS masuk. Pilih satu atau beberapa judul/paket aplikasi yang diizinkan.
3. Jika perlu, tambahkan kondisi teks yang memuat `QRIS`, `terima`, `diterima`, `masuk`, atau kata-kata pembayaran dari aplikasi merchant. Hindari pemicu terlalu luas yang juga cocok dengan informasi saldo atau promosi yang tidak berkaitan.
4. Tambahkan tindakan **HTTP Request**.
5. Atur metode ke `POST`, URL ke `https://<your-domain>/api/payments/gopay/android-notification`, dan jenis konten ke `application/json`.
6. Tambahkan header `x-webhook-secret` dengan nilai yang sama persis seperti `GOPAY_STATIC_WEBHOOK_SECRET`.
7. Atur isi JSON seperti berikut:

```json
{
  "notificationText": "{notification_text}",
  "notificationTitle": "{notification_title}",
  "notificationPackage": "{notification_package}",
  "notificationId": "{notification_post_time}-{notification_package}"
}
```

Nama variabel MacroDroid dapat berbeda menurut versinya. Periksa variabel yang tersedia untuk pemicu tersebut dan gunakan variabel seperti teks notifikasi, judul, nama paket, serta waktu notifikasi. Server mensyaratkan ID notifikasi sepanjang 8–200 karakter.

Atur `GOPAY_NOTIFICATION_PACKAGES` sebagai daftar paket aplikasi yang diizinkan, dipisahkan dengan koma. Contoh:

```text
GOPAY_NOTIFICATION_PACKAGES=com.gojek.app,com.dana
```

Atur `GOPAY_NOTIFICATION_TITLES` sebagai daftar judul yang diizinkan, dipisahkan dengan koma, bila diperlukan. Contoh:

```text
GOPAY_NOTIFICATION_TITLES=GoPay Merchant,DANA
```

Jika daftar paket atau judul diatur, notifikasi dari aplikasi atau judul lain akan diabaikan. Biarkan variabel kosong untuk melewati filter tersebut. Server juga memeriksa setiap nominal Rupiah di dalam notifikasi dan hanya mengubah status pesanan menjadi lunas jika nominalnya sama persis dengan pesanan QRIS statis yang masih menunggu pembayaran dan belum kedaluwarsa, serta ID notifikasi belum pernah diproses.

Jika memperbarui instalasi yang sudah ada, jalankan kembali seluruh isi `supabase/ticket-payments-static-qris.sql` setelah route terbaru di-deploy. Skrip tersebut membuat ulang `confirm_static_qris_payment` agar nominal yang tidak cocok tidak menggunakan ID notifikasi sebelum nominal yang sesuai ditemukan.

Prosedur pengujian MacroDroid:

1. Mulai ulang aplikasi atau deployment setelah mengatur variabel lingkungan.
2. Lakukan pembayaran QRIS uji coba dengan nominal kecil dan pastikan aplikasi merchant/penerima notifikasi berjalan.
3. Pastikan MacroDroid aktif dan tindakan HTTP Request mengembalikan `{"status":"paid"}`.
4. Buka **Riwayat Tiket** dan pastikan status pesanan yang sesuai berubah menjadi `paid` serta QR tiket muncul.
5. Jika responsnya `{"status":"ignored"}`, periksa nominal, nama paket, judul, waktu kedaluwarsa, dan konfigurasi QRIS.
6. Jika responsnya `{"status":"duplicate"}`, berarti ID notifikasi yang sama sudah pernah diproses.
7. Pastikan salinan notifikasi yang sama ditolak. Notifikasi yang sama harus menggunakan ID yang sama; jika ID berbeda, server akan mencocokkan ulang nominal, tetapi biasanya tidak menemukan pesanan yang masih menunggu setelah pembayaran pertama berhasil.

**Penting:** notifikasi Android bukan konfirmasi pembayaran tepercaya dari penyedia pembayaran. Secret bersama dapat diambil dari ponsel atau aplikasi otomatisasi, dan teks notifikasi dapat dipalsukan atau tidak lengkap. Mode ini dapat menandai tiket yang belum dibayar sebagai lunas; cocokkan mutasi merchant dengan pesanan tiket sebelum mengandalkannya di lingkungan produksi.

Admin juga dapat membuka **Admin → Pembayaran** untuk meninjau pesanan terbaru dan mengonfirmasi secara manual pesanan berstatus `pending` atau `failed` setelah memastikan dana benar-benar diterima. Konfirmasi harus menyertakan alasan dan dapat dilengkapi referensi transaksi merchant. Server mencatat admin yang mengonfirmasi beserta waktunya. Pesanan yang sudah dikembalikan dan pesanan yang sudah lunas tidak dapat dikonfirmasi kembali. Terapkan `supabase/ticket-payments-admin-controls.sql` sebelum menggunakan halaman ini.

Atur `NEXT_PUBLIC_SITE_URL` ke origin publik aplikasi yang tepat. Untuk database lama yang dibuat menggunakan SQL pembayaran tiket sebelumnya, jalankan `supabase/ticket-payments-gopay-migration.sql` di SQL Editor Supabase untuk mengganti nama `snap_token` menjadi `payment_deeplink_url`. Untuk database baru, gunakan `supabase/ticket-payments.sql` versi terbaru.

Setelah pembayaran dikonfirmasi, pelanggan akan melihat kode QR di **Riwayat Tiket**. Admin membuka **Admin → Verifikasi tiket**, memilih **Pindai dengan kamera**, mengizinkan akses kamera, lalu mengarahkan kamera ke kode QR pelanggan. Akses kamera memerlukan HTTPS atau localhost. Admin juga dapat menempelkan tautan/kode ke formulir. Verifikasi memeriksa status pembayaran dan tanggal kunjungan, kemudian mencatat setiap pemindaian. Tiket dapat diverifikasi maksimal dua kali. Riwayat pesanan menampilkan jumlah pemakaian dan diperbarui selama halaman terbuka; setelah pemakaian kedua, QR tiket dinonaktifkan.

Untuk proyek lama yang sudah menjalankan `supabase/ticket-payments.sql`, jalankan juga `supabase/ticket-verification-limits.sql` di SQL Editor Supabase untuk mengaktifkan batas pemakaian dua kali dan notifikasi pemakaian. Proyek baru cukup menggunakan `supabase/ticket-payments.sql` versi terbaru.

Untuk menguji verifikasi tiket tanpa menyelesaikan pembayaran, jalankan `supabase/ticket-payments-test-ticket.sql` di SQL Editor Supabase **hanya di proyek pengembangan**. Skrip ini membuat atau memperbarui satu tiket contoh berstatus lunas untuk akun admin terbaru (atau akun terbaru jika tidak ada admin), yang berlaku pada tanggal saat ini di Jakarta. Masuk sebagai admin, lalu masukkan kode berikut di **Admin → Verifikasi tiket**:

```text
TESTTICKET0000000000000000000000000000000001
```

Data contoh ini bukan bukti pembayaran sungguhan. Hapus setelah pengujian dengan menjalankan `delete from public.ticket_orders where order_id = 'TEST-ONLY-VERIFICATION-0001';`.

## Pelajari lebih lanjut

Untuk mempelajari Next.js lebih lanjut, lihat sumber berikut:

- [Dokumentasi Next.js](https://nextjs.org/docs) — pelajari fitur dan API Next.js.
- [Belajar Next.js](https://nextjs.org/learn) — tutorial Next.js interaktif.

Anda juga dapat melihat [repositori GitHub Next.js](https://github.com/vercel/next.js). Saran dan kontribusi Anda dipersilakan!

## Deploy di Vercel

Cara termudah untuk men-deploy aplikasi Next.js adalah menggunakan [Platform Vercel](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) dari pembuat Next.js.

Lihat [dokumentasi deployment Next.js](https://nextjs.org/docs/app/building-your-application/deploying) untuk detail lebih lanjut.
=======
# dinas
website dinas kebudayaan dan pariwisata kab. Brebes
>>>>>>> 19c713aa04565fb1969dee51ac94721f36a5fb52
# dinas
# dinas
# dinas
# dinas
# dinas
