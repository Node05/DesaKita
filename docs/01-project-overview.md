# 01 — Ikhtisar proyek

DesaKita adalah SPA marketplace UMKM dengan frontend React dan API Express/PostgreSQL. **VERIFIED pada source**: autentikasi, profil, katalog UMKM/produk, seller portal, checkout/order, pembayaran Midtrans, chat, review, admin SIE. Keberhasilan deploy dan koneksi database produksi **PARTIALLY VERIFIED**.

| Direktori | Peran |
|---|---|
| `frontend/src/pages` | halaman publik, pembeli, seller, admin |
| `frontend/src/components` | UI, layout, auth guard, chat |
| `frontend/src/services` | API fetch, socket, cart/order lokal |
| `backend/src/routes` | deklarasi route |
| `backend/src/controllers` | SQL, validasi dan aturan bisnis |
| `backend/src/middlewares` | JWT/RBAC, limiter |
| `backend/src/config` | pool database, role, seed |
| `backend/src/socket` | Socket.IO chat |
| `backend/src/utils` | JWT dan Cloudinary |
| `desakita.sql` | schema PostgreSQL |

| Lapisan | Teknologi terverifikasi |
|---|---|
| Frontend | React 19, React Router 7, Vite 8, Tailwind |
| Backend | Node.js CommonJS, Express 5, Socket.IO |
| Database | PostgreSQL via `pg`, `DATABASE_URL` |
| Integrasi | Midtrans, Cloudinary, Google credential, Gemini |

| Fitur | Status dan batas verifikasi |
|---|---|
| Auth/RBAC | VERIFIED; role `pembeli`, `penjual`, `admin` |
| UMKM/produk | VERIFIED; endpoint seller dan katalog |
| Cart | VERIFIED frontend; localStorage, bukan tabel DB |
| Payment/order | VERIFIED pada controller dan webhook |
| Chat | VERIFIED; REST, Socket.IO, unggah gambar |
| Verifikasi UMKM | PARTIALLY VERIFIED; status schema ada, route moderasi admin tidak ditemukan |
| Cloudflare Tunnel | NOT FOUND |

Rujukan: `frontend/package.json`, `backend/package.json`, `backend/src/server.js`, `desakita.sql`.
