# 06 — Dokumentasi frontend

Routing didefinisikan di `frontend/src/App.jsx` dengan React Router. `GuestRoute` membatasi halaman login/register bagi pengguna masuk; `ProtectedRoute` memakai allowlist role. Sebagian besar halaman marketplace dan seller dapat diakses role pembeli, penjual, atau admin di level route; guard tersebut bukan bukti otorisasi API.

| Rute | Halaman |
|---|---|
| `/`, `/tentang`, `/syarat-ketentuan`, `/cara-belanja`, `/transaksi-escrow`, `/jaminan-pengembalian`, `/kebijakan-privasi` | landing/informasi |
| `/register`, `/login` | autentikasi guest |
| `/beranda`, `/produk/:slug`, `/toko`, `/toko/:slug` | katalog |
| `/keranjang`, `/pembayaran`, `/bayar/:orderCode`, `/pesanan` | order/payment |
| `/chat`, `/chat/:conversationId` | chat |
| `/profil`, `/pengaturan`, `/pengaturanumum` | profil/pengaturan |
| `/dashboard_umkm`, `/kelolatoko`, `/kelolaproduk`, `/pengaturan-toko`, `/buka-toko` | seller |
| `/admin/login`, `/dashboard_admin` | portal dan dashboard admin |

Integrasi API terkumpul di `services/api.js`; token dan user disimpan pada localStorage (`desakita_token`, `desakita_user`). Cart dan daftar order lokal juga memakai localStorage (`services/cart.js`, `services/payment.js`). API memakai fetch; 401 tertentu membersihkan sesi. Chat memakai `services/chatSocket.js` serta REST fallback/operasi untuk pesan.

| Halaman/fitur | API utama |
|---|---|
| Login/register/profil | `/api/auth/*` |
| Beranda/katalog/detail | `/api/categories`, `/api/products`, `/api/umkm` |
| Checkout/pesanan | `/api/payments/*` |
| Chat | `/api/chat/*` dan Socket.IO |
| Portal UMKM | `/api/umkm/mine/*`, `/api/uploads/image` |
| Admin/SIE | `/api/auth/admin/*`, `/api/admin/sie*`, payments orders |

Form validation dan loading/error state berada pada masing-masing page/component; tidak ditemukan validasi skema form terpusat. UI SIE menggunakan Recharts dan export PDF/XLSX di sisi browser. Rujukan: `frontend/src/App.jsx`, `services/api.js`, `services/cart.js`, `services/payment.js`, `components/auth/ProtectedRoute.jsx`.
