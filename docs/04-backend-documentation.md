# 04 — Dokumentasi backend

## Modul

| Modul | Route prefix | Controller / fungsi |
|---|---|---|
| Auth | `/api/auth` | registrasi, login, Google credential, profil, password, soft delete, admin OTP |
| Katalog | `/api/categories`, `/api/products` | kategori dan listing/detail produk |
| UMKM | `/api/umkm` | listing/detail toko dan seller CRUD/dashboard |
| Payment | `/api/payments` | checkout, order, webhook Midtrans, status, verifikasi admin |
| Chat | `/api/chat` | percakapan, pesan, attachment, baca/unread |
| Review | `/api/reviews` | daftar, upsert, hapus review |
| Admin | `/api/admin` | dashboard SIE, drilldown, log export, AI briefing |
| Upload | `/api/uploads` | validasi signature gambar dan upload Cloudinary |

## Lapisan dan data

`routes/index.js` memetakan route; setiap route mengimpor controller secara langsung. Controller sekaligus menjalankan query PostgreSQL melalui pool (`config/db.js`), validasi, dan response. Tidak ditemukan service layer. Query umumnya memakai placeholder `$1` dan transaksi eksplisit untuk operasi multi langkah tertentu (order, produk, payout). Koneksi SSL disetel `rejectUnauthorized:false`.

Middleware bersama: `authenticateToken`, `authorizeRoles`, limiter chat, serta limiter/brute-force admin. Penanganan error kebanyakan per-controller, response JSON dengan `error` dan kadang `detail`; tidak ada global error middleware terlihat. JSON request dibatasi 1 MB.

## Seed

`backend/src/config/seed.js` dapat dijalankan dengan `npm run seed`; tinjau nilai dan side effects pada file sebelum menjalankan di lingkungan nyata. Source code aplikasi tidak disentuh dalam tugas dokumentasi ini.

Rujukan: `backend/src/app.js`, `routes/`, `controllers/`, `middlewares/`, `config/db.js`.
