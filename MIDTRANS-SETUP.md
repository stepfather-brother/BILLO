# BILLIO — GitHub + Vercel + Supabase + Midtrans (Sandbox)

Paket ini mempertahankan halaman HTML/CSS/JS dan aset website BILLIO dari starter yang diberikan, lalu mengganti backend PHP/MySQL menjadi Vercel Node.js Functions + Supabase PostgreSQL.

> **Status:** starter integrasi untuk dipasang dan diuji. Bukan sistem produksi yang sudah aktif. Harus mengisi environment variables, menjalankan SQL, memasang webhook Midtrans, dan melakukan tes end-to-end. Jangan gunakan pembayaran live sebelum seluruh tes dan review bisnis selesai.

## Struktur penting

- `index.html`, `events.html`, `checkout.html`, halaman pendukung: frontend website.
- `assets/`: CSS, JavaScript, gambar, dan data event.
- `api/create-payment.js`: validasi pesanan, hitung harga di server, simpan pesanan, membuat Snap Redirect.
- `api/notification.js`: verifikasi signature, nominal, dan status server-to-server Midtrans; update status pesanan.
- `api/order-status.js`: cek status dengan kombinasi nomor pesanan + email.
- `api/_lib/server.js`: helper Supabase dan Midtrans.
- `database/schema.sql`: skema Supabase PostgreSQL.
- `.env.example`: daftar environment variables tanpa rahasia asli.

## A. Buat Supabase

1. Daftar/login di https://supabase.com/ lalu buat project baru.
2. Simpan database password di tempat aman.
3. Buka **SQL Editor** pada project.
4. Buka file `database/schema.sql`, salin seluruh isinya, lalu jalankan di SQL Editor.
5. Buka **Project Settings → API** (atau Connect/API Keys, tergantung tampilan dashboard).
6. Salin Project URL dan **service_role/secret key**. Key ini rahasia server; jangan taruh di HTML, JavaScript browser, screenshot publik, atau repository.

## B. Buat repository GitHub

1. Buat repository baru bernama `BILLIO` (Private disarankan).
2. Ekstrak ZIP ini.
3. Upload **isi folder proyek** ke root repository (file `index.html` harus langsung terlihat di root, bukan tersimpan di folder bertingkat lain).
4. Pastikan `.env` asli dan kredensial tidak diunggah. `.env.example` aman karena hanya placeholder.

## C. Deploy ke Vercel

1. Login ke https://vercel.com/.
2. Pilih **Add New → Project**, lalu import repository `BILLIO` dari GitHub.
3. Framework preset: **Other**. Root Directory: `./` (root repository). Build Command dan Output Directory dapat dikosongkan; halaman statis disajikan langsung.
4. Pada **Environment Variables**, tambahkan variabel berikut untuk Environment `Production` dan `Preview` (minimal Production saat uji domain utama):

   | Name | Value |
   |---|---|
   | `SUPABASE_URL` | Project URL Supabase |
   | `SUPABASE_SERVICE_ROLE_KEY` | Service role/secret key Supabase |
   | `MIDTRANS_SERVER_KEY` | Sandbox Server Key Midtrans |
   | `MIDTRANS_IS_PRODUCTION` | `false` |
   | `APP_URL` | URL deployment Vercel, misalnya `https://billio-xxxx.vercel.app` |

5. Deploy. Setelah deploy pertama, pastikan URL `https://...vercel.app/index.html` bisa dibuka.
6. Jika mengubah environment variables, lakukan redeploy agar nilai baru digunakan.

## D. Siapkan Midtrans Sandbox

1. Login ke https://dashboard.midtrans.com/ dan aktifkan/masuk ke mode Sandbox.
2. Ambil Sandbox **Server Key**. Masukkan hanya ke Vercel Environment Variables sebagai `MIDTRANS_SERVER_KEY`.
3. Di pengaturan konfigurasi notifikasi Midtrans, set **Payment Notification URL** menjadi:
   `https://YOUR-VERCEL-DOMAIN.vercel.app/api/notification`
4. Simpan, lalu gunakan detail pembayaran uji dari dokumentasi Sandbox Midtrans.
5. Pastikan Vercel domain sudah HTTPS dan API notification dapat diakses publik oleh Midtrans.

## E. Uji alur

1. Buka halaman event dan pilih tiket yang tersedia.
2. Isi form checkout menggunakan data uji.
3. Klik Bayar Sekarang. Browser harus diarahkan ke Snap Sandbox.
4. Selesaikan pembayaran uji.
5. Midtrans memanggil `/api/notification`; endpoint memverifikasi signature dan meminta status transaksi ke Midtrans lagi sebelum mengubah database.
6. Setelah kembali ke `checkout.html?payment=finish`, halaman mengecek status ke `/api/order-status`.
7. QR ticket hanya ditampilkan ketika status database `paid`.
8. Uji halaman `check-registration.html` dengan nomor pesanan dan email yang sama.

## Katalog tiket yang diizinkan server

Backend sengaja memvalidasi harga di server, bukan mempercayai harga dari browser:

- ID `116`: EARLY BIRD — FESTIVAL (REGULER), Rp75.000, tersedia.
- ID `117`: EARLY BIRD — PREMIUM (VIP), Rp125.000, tidak dijual karena data frontend sumber menandainya sold out.
- Biaya platform: Rp5.000 per tiket.
- Maksimum: 5 tiket per pesanan.

Periksa dan ubah katalog di `api/create-payment.js` hanya jika harga, status, kuota, dan persetujuan penyelenggara sudah benar. Starter ini belum mengurangi/menahan stok secara transaksional; jangan membuka penjualan massal tanpa menambahkan sistem inventory/reservasi kuota yang aman.

## Catatan keamanan & batasan

- Jangan pernah menaruh Supabase service role key atau Midtrans Server Key di frontend, file `.env` yang di-commit, atau repo publik.
- Tabel `orders` memakai RLS ON tanpa policy untuk `anon`/`authenticated`; akses database dilakukan oleh server function dengan service role.
- Endpoint status mewajibkan order ID + email. Tetap tambahkan rate limiting/CAPTCHA sebelum traffic publik besar.
- Ticket code acak dibuat server-side dan hanya dikembalikan setelah status `paid`.
- Pengiriman email e-ticket belum dikonfigurasi. QR tampil di halaman status pesanan; integrasikan layanan email terpisah bila ingin email otomatis.
- Validasi harga dan pembayaran tersedia, tetapi inventory locking, refund workflow, admin dashboard, scan/check-in anti-replay, email delivery, audit log, dan rate limiting belum termasuk.
- QR ditampilkan memakai QR Server API eksternal. Untuk produksi yang lebih ketat, generate QR secara server-side atau gunakan library lokal.
- Pastikan data event, nama penyelenggara, harga, kuota, biaya, dan kebijakan privasi sudah benar sebelum transaksi sungguhan.

## Endpoint

- `POST /api/create-payment`
- `POST /api/notification`
- `GET /api/order-status?order_id=BILLIO-...&email=...`

## Local preview

Frontend bisa dipreview dengan static server, tetapi API pembayaran membutuhkan environment variables dan runtime Vercel. Gunakan `vercel dev` setelah memasang Vercel CLI dan menghubungkan project, atau deploy Preview ke Vercel untuk menguji API.
