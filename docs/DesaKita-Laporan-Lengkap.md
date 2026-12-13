# DESAKITA — LAPORAN DOKUMENTASI TEKNIS LENGKAP

Dokumen reverse engineering repository DesaKita
Status informasi: VERIFIED, PARTIALLY VERIFIED, NOT FOUND

---

# 01 â€” Ikhtisar proyek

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


---

# 02 â€” Arsitektur sistem

Browser React mengakses REST JSON melalui `fetch`, dan Socket.IO untuk chat. Express memasang route/middleware; controller menjalankan query berparameter langsung lewat pool `pg`. Service/repository layer dan OpenAPI tidak ditemukan.

```mermaid
flowchart LR
 B[React SPA] -->|REST + Bearer JWT| E[Express]
 B <-->|Socket.IO JWT| S[Chat socket]
 E --> R[Routes dan middleware]
 R --> C[Controllers: SQL dan logika]
 C --> DB[(PostgreSQL / pg Pool)]
 C --> M[Midtrans]
 M -->|webhook| E
 C --> CL[Cloudinary]
 C --> G[Gemini API]
 B -->|Google credential| C
```

`server.js` memuat dotenv, membuat HTTP server, mengaktifkan socket, dan listen pada `PORT` (default 5000). `app.js` memasang CORS allowlist, JSON limit 1 MB, static `/uploads/chat`, health root, lalu router `/api`. `routes/index.js` memasang `/auth`, `/categories`, `/umkm`, `/products`, `/payments`, `/admin`, `/chat`, `/reviews`, `/uploads`.

Vite proxy development meneruskan `/api`, `/uploads`, `/socket.io` ke port 5000. Frontend menggunakan `VITE_API_URL` atau origin saat ini. Integrasi eksternal terlihat pada kode; status operasionalnya PARTIALLY VERIFIED. Rujukan: `backend/src/{server.js,app.js,routes/index.js,config/db.js,socket/chat.socket.js}`, `frontend/vite.config.js`.


---

# 03 â€” Desain database

Sumber `desakita.sql`; database live tidak diinspeksi (**PARTIALLY VERIFIED**). Tidak ditemukan `CREATE VIEW`. File memuat schema awal serta ALTER tambahan; sistem migration berurutan tidak ditemukan.

| Tabel | Kolom dan tipe utama (lihat SQL untuk definisi lengkap) |
|---|---|
| `users` | id bigint, name/email varchar, password_hash text, role user_role, is_active, timestamps, deleted_at, delete_reason |
| `umkm` | user_id, nama/slug, address/village/district, latitude/longitude numeric, status enum, verified_by/at, is_open, rekening bank, pickup_schedule |
| `categories` | name, slug, description, timestamps |
| `products` | umkm_id, category_id, name/slug, price numeric(14,2), unit, availability/content_status enum, moderator fields, stock, sku |
| `product_images` | product_id, image_path, is_primary, created_at |
| `umkm_announcements` | umkm_id, title/content, moderation fields, date range |
| `umkm_contacts` | umkm_id, platform enum, contact_value, primary/verification fields |
| `umkm_operating_hours` | umkm_id, day_of_week, open/close time, is_closed |
| `umkm_interactions` | umkm_id, product_id, interaction_type enum, created_at |
| `orders` | order_code, user_id, recipient/shipping, amount numeric, payment status, QRIS fields, fulfillment_status, stock_deducted |
| `order_items` | order_id, product_id, item snapshot, price, quantity, subtotal |
| `conversations` | umkm_id, buyer_id, product_id, timestamps |
| `conversation_participants` | conversation_id, user_id, participant_role, last_read_at |
| `messages` | conversation_id, sender_id, product_id, content, type, read state |
| `message_attachments` | message_id, file_url, mime_type, file_size, original_name |
| `product_reviews` | product_id, user_id, order_id, rating, comment |
| `escrow_payouts` | umkm_id, user_id, amount, rekening, status, reference_code |
| `admin_activity_logs` | admin_id, action, entity, JSONB old/new values |
| `data_export_logs` | exported_by, export metadata, JSONB filters |
| `system_settings` | setting_key/value, updated_by |
| `admin_login_attempts` | email, ip, user_agent, status, created_at |
| `admin_login_otps` | user_id, challenge_id, otp_hash, attempts, expiry/use timestamps |

ENUM: `contact_platform`, `content_status`, `interaction_type`, `product_availability`, `umkm_status`, `user_role`. Constraint: rating 1â€“5, quantity/payout positif, harga nonnegatif, koordinat terikat rentang, jam buka valid, tanggal pengumuman terurut, tipe pesan/status OTP/format export terbatas. Unique meliputi email, slug toko, kategori, slug produk per toko, order code, satu toko per user, review per user-produk, conversation per buyer-toko, participant, reference payout.

```mermaid
erDiagram
 users ||--o| umkm : owns
 umkm ||--o{ products : lists
 categories ||--o{ products : classifies
 products ||--o{ product_images : has
 users ||--o{ orders : places
 orders ||--o{ order_items : contains
 users ||--o{ conversations : buyer
 umkm ||--o{ conversations : store
 conversations ||--o{ messages : contains
 messages ||--o{ message_attachments : has
 products ||--o{ product_reviews : receives
 umkm ||--o{ escrow_payouts : receives
```

Foreign key lengkap ada pada SQL. On-delete mencakup CASCADE, SET NULL, RESTRICT sesuai entitas. Index mencakup status katalog/toko, FK, log, chat/unread, autentikasi admin, review, payout. Cart disimpan di localStorage dan bukan tabel.

Kecocokan dengan aplikasi: PARTIALLY VERIFIED / cukup cocok untuk MVP marketplace. Query utama backend memakai users, umkm, categories, products, product_images, orders, order_items, product_reviews, tabel chat, dan escrow_payouts. Relasi katalog, order, chat, review, seller dashboard, dan SIE dasar dapat ditelusuri ke FK/query.

Gap database yang perlu dicatat:
- payment_status dan fulfillment_status pada orders masih VARCHAR tanpa CHECK/ENUM, padahal controller bergantung pada nilai pending, verifying, paid, failed, expired, perlu_diproses, siap_kirim, dikirim, dan selesai.
- Nilai uang, subtotal, total, dan stock belum seluruhnya memiliki constraint nonnegatif.
- Database tidak memaksa subtotal = price * quantity atau total order konsisten dengan item, ongkir, dan diskon; aturan berada di controller.
- Tidak ada trigger umum untuk updated_at.
- Conversation unik per buyer-UMKM, sehingga product_id hanya menjadi konteks awal thread.
- participant_role chat hanya divalidasi sebagai buyer/seller; kecocokan dengan pemilik toko ditangani controller/socket.
- escrow_payouts.user_id tidak memiliki ON DELETE eksplisit.
- Tabel umkm_announcements, system_settings, admin_activity_logs, serta sebagian tabel UMKM ada di schema tetapi route CRUD lengkapnya tidak ditemukan.
- Cart memang tidak memiliki tabel karena frontend memakai localStorage; fitur lintas perangkat belum didukung.

Kesimpulan: database cocok untuk MVP dan alur utama saat ini. Sebelum produksi, prioritaskan constraint/ENUM status order, validasi nominal dan stok di database, trigger updated_at, audit locking stok, indeks order tambahan, serta keputusan implementasi atau future scope untuk tabel yang belum dipakai. Kecocokan dengan database Neon live belum diverifikasi.


---

# 04 â€” Dokumentasi backend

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


---

# 05 â€” Referensi API

Semua path berawalan `/api`, kecuali health check `GET /` pada `app.js`. `JWT` berarti Bearer token wajib. Detail payload dan respons spesifik lihat handler yang dicantumkan; route saja tidak mendokumentasikan seluruh kontrak runtime. Error umum berupa JSON `{error}`; input tidak valid umumnya 400, tanpa token 401, role ditolak 403, limiter 429, kegagalan internal 500.

| Method | Path | Auth / akses | Handler |
|---|---|---|---|
| GET | `/` | publik | health check `app.js` |
| POST | `/auth/register` | publik | `auth.register` |
| POST | `/auth/login` | publik | `auth.login` |
| POST | `/auth/google` | publik | `auth.googleAuth` |
| GET | `/auth/me` | JWT | `auth.me` |
| PUT | `/auth/profile` | JWT | `auth.updateProfile` |
| PUT | `/auth/password` | JWT | `auth.changePassword` |
| DELETE | `/auth/account` | JWT | `auth.deleteAccount` |
| GET | `/auth/admin/challenge` | publik + limiter | `adminAuth.getAdminChallenge` |
| POST | `/auth/admin/login` | publik + limiter | `adminAuth.adminLoginStep1` |
| POST | `/auth/admin/verify-otp` | publik + limiter | `adminAuth.adminVerifyOtp` |
| POST | `/auth/admin/resend-otp` | publik + limiter | `adminAuth.adminResendOtp` |
| GET | `/categories` | publik | `category.getCategories` |
| GET | `/products` | publik | `product.getProducts` |
| GET | `/products/:slug` | publik | `product.getProductBySlug` |
| GET | `/umkm` | publik | `umkm.getActiveUmkm` |
| GET | `/umkm/:slug` | publik | `umkm.getUmkmBySlug` |
| GET | `/umkm/mine` | JWT | `umkm.getMyUmkm` |
| POST | `/umkm` | JWT | `umkm.createMyUmkm` |
| PUT | `/umkm/mine` | JWT | `umkmSeller.updateMyUmkm` |
| GET | `/umkm/mine/dashboard` | JWT | `umkmSeller.getSellerDashboard` |
| PATCH | `/umkm/mine/orders/:orderId/status` | JWT | `umkmSeller.updateSellerOrderStatus` |
| POST | `/umkm/mine/withdraw` | JWT | `umkmSeller.requestEscrowWithdraw` |
| GET/POST | `/umkm/mine/products` | JWT | list/create products |
| PUT/DELETE | `/umkm/mine/products/:productId` | JWT | update/delete products |
| POST | `/payments/webhook` | signature Midtrans | `payment.handleWebhook` |
| POST | `/payments/checkout` | JWT, all roles | `createCheckout` |
| GET | `/payments/orders` | JWT, all roles | `listOrders` |
| POST | `/payments/orders/:orderCode/confirm` | JWT, all roles | `confirmPayment` |
| POST | `/payments/orders/:orderCode/cancel` | JWT, all roles | `cancelOrder` |
| PATCH | `/payments/orders/:orderCode/receive` | JWT, all roles | `confirmOrderReceived` |
| GET | `/payments/status/:orderCode` | JWT, all roles | `getOrderStatus` |
| POST | `/payments/orders/:orderCode/verify` | admin + MFA | `verifyPaymentByAdmin` |
| GET | `/reviews/product/:productId` | publik | `getProductReviews` |
| GET | `/reviews/my` | JWT | `getMyReviews` |
| POST | `/reviews/product/:productId` | JWT | `upsertProductReview` |
| DELETE | `/reviews/:reviewId` | JWT | `deleteProductReview` |
| GET | `/admin/sie` | admin + MFA | `getExecutiveDashboard` |
| GET | `/admin/sie/drilldown` | admin + MFA | `getSieDrilldown` |
| POST | `/admin/sie/export-log` | admin + MFA | `logSieExport` |
| POST | `/admin/sie/ai-briefing` | admin + MFA | `generateAiExecutiveBriefing` |
| GET | `/chat/unread-count`, `/chat/conversations` | JWT | unread/list |
| POST | `/chat/conversations` | JWT | create/get conversation |
| GET | `/chat/conversations/:id/messages` | JWT | list messages |
| POST | `/chat/conversations/:id/messages` | JWT + limiter | send message |
| POST | `/chat/conversations/:id/attachments` | JWT + limiter, multipart `image` | upload image message |
| PATCH | `/chat/conversations/:id/read` | JWT | mark read |
| POST | `/uploads/image` | JWT, multipart `image` | Cloudinary upload |

Query yang digunakan frontend meliputi `products` filter, `orders?codes=...` atau `all=true`, parameter SIE/drilldown, `chat/conversations?q`, pagination messages `beforeId/limit`, seller dashboard `period`. Bentuk lengkap dan validasi input: `backend/src/routes/*.routes.js` dan controller pasangannya. Temuan akses: middleware seller UMKM hanya memastikan JWT pada route; kepemilikan harus dipastikan handler. Pembatasan hanya semua role tidak sama dengan pembatasan pembeli secara semantik; periksa handler transaksi sebelum integrasi baru.


---

# 06 â€” Dokumentasi frontend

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


---

# 07 â€” Proses bisnis

Diagram menunjukkan urutan yang didukung route/controller; langkah yang mensyaratkan layanan eksternal bergantung pada konfigurasi runtime.

```mermaid
flowchart TD
 A[Daftar / login] --> B{Role dan sesi}
 B -->|pembeli| C[Jelajah katalog]
 B -->|penjual| D[Daftar atau kelola toko]
 C --> E[Cart localStorage]
 E --> F[Checkout API membuat order]
 F --> G[Midtrans / QRIS]
 G --> H[Webhook atau konfirmasi status]
 H --> I[Order paid]
 I --> J[Seller proses pesanan]
 J --> K[Pembeli konfirmasi diterima]
 K --> L[Review produk]
 C --> M[Chat seller via REST/Socket.IO]
 D --> N[Kelola produk dan dashboard]
 N --> O[Permintaan pencairan escrow]
 P[Admin login challenge + OTP] --> Q[SIE dashboard dan drilldown]
 Q --> R[Export log / AI briefing]
```

## Status pelacakan

| Alur | Temuan |
|---|---|
| Registrasi/login | Auth password tersedia; Google credential juga memiliki handler. Role default schema `pembeli`. |
| Pengelolaan UMKM | User dapat membuat dan mengubah toko; status `pending` tersedia. Route admin untuk verifikasi toko tidak ditemukan, jadi keseluruhan moderasi NOT FOUND/PARTIALLY VERIFIED. |
| Produk | Seller membuat/mengubah/menghapus produk; schema mendukung moderasi dan stok. |
| Jelajah | Endpoint kategori, produk, UMKM publik. |
| Keranjang | Disimpan di browser, tidak tersinkron ke DB sebelum checkout. |
| Checkout | Controller membuat order dan item; validasi pembayaran serta stok berada pada payment controller. |
| QRIS | Midtrans Snap/API dan webhook tersedia; lihat dokumen pembayaran. |
| Status transaksi | Ada cancel, receive, seller fulfillment, verifikasi admin. |
| Chat | Conversation unik buyer-toko, pesan REST/Socket.IO, lampiran gambar. |
| Admin/SIE | Login terpisah 2 langkah; SIE agregasi dan drilldown. |

Referensi: `auth.controller.js`, `umkm.controller.js`, `umkmSeller.controller.js`, `payment.controller.js`, `chat.controller.js`, `admin.controller.js`.


---

# 08 â€” Autentikasi dan keamanan

## Kontrol yang ditemukan

| Kontrol | Implementasi |
|---|---|
| Password | bcryptjs hash cost 10 dan compare (`auth.controller.js`) |
| JWT | Bearer token; standar 7 hari, token admin MFA 8 jam, challenge 5 menit (`utils/jwt.js`) |
| Role | `pembeli`, `penjual`, `admin`; `authorizeRoles` mengembalikan 401/403 |
| Admin | challenge, OTP, catatan percobaan, limiter; admin endpoint mensyaratkan claim `mfa:true` |
| SQL injection | Query `pg` umumnya menggunakan parameter `$1` dan seterusnya |
| CORS | Origin allowlist, credentials aktif; konfigurasi `CORS_ORIGINS`/`FRONTEND_URL` |
| Rate limit | Admin auth burst limiter, chat per-user/per-aksi limiter |
| Upload | batas 5 MB gambar umum, signature magic bytes, folder allowlist; chat 3 MB |
| Response file | `/uploads/chat` memakai `nosniff` dan inline disposition |
| Admin SIE | Router memakai authenticate + admin role di seluruh route |

## Temuan dan risiko implementasi

`JWT_SECRET` memiliki fallback literal development di `utils/jwt.js`; production harus memastikan secret kuat wajib dan fallback tidak digunakan. Token disimpan di localStorage sehingga dapat dibaca oleh JavaScript halaman. Tidak tampak kebijakan CSP, proteksi CSRF eksplisit (auth menggunakan Bearer), schema validation middleware, atau global error sanitizer. Beberapa controller mengirim `err.message` pada `detail`, berpotensi membocorkan detail internal. Pool database memakai `ssl.rejectUnauthorized:false`, sehingga verifikasi sertifikat dinonaktifkan.

`authorizeRoles` memeriksa role/MFA, tetapi route UMKM seller kebanyakan hanya memanggil `authenticateToken`; validasi bahwa user memiliki toko harus dicek pada controller masing-masing. Payment route memberikan `ALL_ROLES`; kepemilikan order perlu dipastikan handler. File upload Cloudinary memeriksa signature, namun limit 5 MB dan MIME berasal dari signature; tinjau batas operasional/storage. Rate limiter in-memory tidak menjamin konsistensi lintas instance/serverless.

Rekomendasi: fail-fast jika secret tidak diset; rotasi credential; gunakan TLS verification; validasi payload terpusat; audit kepemilikan pada setiap query perubahan; sanitasi error; CSP dan pertimbangkan strategi sesi yang mengurangi dampak XSS; rate limit terdistribusi bila multi-instance. Ini rekomendasi, bukan klaim kontrol yang sudah berjalan.

Rujukan: `backend/src/{utils/jwt.js,middlewares/auth.middleware.js,middlewares/adminBruteForce.middleware.js,middlewares/chatRateLimit.middleware.js,config/db.js,routes/upload.routes.js,controllers/auth.controller.js}`.


---

# 09 â€” Administrator dan SIE

Portal admin memiliki login terpisah di `/admin/login`; challenge, kata sandi, OTP, dan resend endpoint disediakan. Challenge CAPTCHA/nonce, OTP hash dan attempt/expiry ditangani `adminAuth.controller.js`; tabel pendukungnya `admin_login_attempts` dan `admin_login_otps`. Token admin berisi `mfa:true`; middleware menolak pemanggilan admin role tanpa claim tersebut.

| Endpoint | Fungsi |
|---|---|
| `GET /api/admin/sie` | ringkasan eksekutif dan metrik agregat |
| `GET /api/admin/sie/drilldown` | detail terfilter berdasarkan tipe |
| `POST /api/admin/sie/export-log` | simpan metadata export |
| `POST /api/admin/sie/ai-briefing` | briefing berbasis Gemini atau fallback lokal |

Semua route admin dipasang setelah `authenticateToken` dan `authorizeRoles(admin)`. Dashboard frontend terpecah ke overview, UMKM intelligence, product intelligence, financial/operational, AI briefing, dan export. Recharts menampilkan grafik; jsPDF/XLSX berjalan di browser. Sumber: `pages/pages_superadmin/*`, `controllers/admin.controller.js`, `controllers/adminAi.controller.js`, `routes/admin.routes.js`.

Schema mencakup `admin_activity_logs`, `data_export_logs`, `system_settings`, tetapi endpoint untuk mengelola semua tabel tersebut tidak tampak. Export log memang terhubung. **Verifikasi/persetujuan UMKM oleh admin tidak ditemukan sebagai endpoint**; status/field verifikator ada di schema. Karenanya klaim proses administrasi penuh tidak dapat dibuat. Gemini memerlukan `GEMINI_API_KEY`; ketersediaannya runtime tidak diverifikasi.


---

# 10 â€” Pembayaran dan escrow

## Integrasi

`payment.controller.js` memuat konfigurasi Midtrans dari `MIDTRANS_SERVER_KEY`, `MIDTRANS_IS_PRODUCTION` dan signature key (fallback ke server key). Frontend menyediakan checkout order, halaman status QRIS, daftar order, pembatalan dan konfirmasi penerimaan. Detail transaksi dikendalikan backend; jangan menganggap tampilan frontend sebagai bukti pembayaran.

| Endpoint | Peran |
|---|---|
| `POST /api/payments/checkout` | membuat order dan memulai checkout |
| `POST /api/payments/webhook` | menerima notifikasi; diverifikasi SHA-512 signature |
| `GET /api/payments/status/:orderCode` | status order |
| `GET /api/payments/orders` | daftar order |
| `POST /api/payments/orders/:orderCode/confirm` | langkah konfirmasi pembayaran |
| `POST .../:orderCode/cancel` | pembatalan |
| `PATCH .../:orderCode/receive` | konfirmasi penerimaan |
| `POST .../:orderCode/verify` | verifikasi admin |

Status pembayaran/fulfillment, QRIS, shipping, diskon disimpan di `orders`; item produk snapshot berada pada `order_items`. Seller mengubah fulfillment melalui endpoint UMKM; controller mensyaratkan order lunas sebelum diproses. Stok dikurangi dengan status `stock_deducted` pada schema. Keranjang tetap localStorage hingga checkout.

## Escrow

Schema menyimpan `escrow_payouts`; seller memiliki endpoint `/api/umkm/mine/withdraw`. Controller menggunakan transaksi DB untuk memeriksa saldo dan mencatat payout. **Integrasi transfer bank otomatis tidak ditemukan**; pencairan yang tercatat di tabel tidak membuktikan dana sungguh ditransfer. Mekanisme pelepasan dana dan rekonsiliasi operasional perlu dipahami dari payment controller sebelum dipakai.

Rujukan: `backend/src/controllers/payment.controller.js`, `umkmSeller.controller.js`, `routes/payment.routes.js`, `frontend/src/pages/pages_user/{Pembayaran,CheckoutQris,Pesanan}.jsx`, `desakita.sql`.


---

# 11 â€” Deployment dan konfigurasi

## Variabel konfigurasi

Nama berikut dibaca kode; isi aktual tidak dipublikasikan. Nilai `.env` sengaja tidak dibaca.

| Variabel | Penggunaan |
|---|---|
| Backend `DATABASE_URL` | PostgreSQL connection string |
| Backend `JWT_SECRET` | penandatanganan token; source memiliki fallback development yang harus dihindari |
| Backend `PORT` | port HTTP, default 5000 |
| Backend `CORS_ORIGINS`, `FRONTEND_URL` | allowlist CORS/socket |
| Backend `MIDTRANS_SERVER_KEY`, `MIDTRANS_SIGNATURE_KEY`, `MIDTRANS_IS_PRODUCTION` | payment dan verifikasi webhook |
| Backend `CLOUDINARY_URL` atau `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | upload gambar |
| Backend `GOOGLE_CLIENT_ID` | verifikasi Google sign-in |
| Backend `GEMINI_API_KEY`, `GEMINI_MODEL` | AI briefing SIE |
| Frontend `VITE_API_URL` | base URL backend |
| Frontend `VITE_GOOGLE_CLIENT_ID` | Google sign-in UI |

## Pengembangan lokal

Prasyarat: Node.js dan PostgreSQL yang dapat diakses. Instal dependency di `backend` dan `frontend` dengan `npm install`; set variabel sesuai kebutuhan di environment lokal; jalankan backend `npm run dev` (nodemon, port default 5000), lalu frontend `npm run dev`. Vite mem-proxy API, upload dan socket ke backend lokal. Build frontend dengan `npm run build`, preview `npm run preview`; backend start `npm start`.

`backend/vercel.json` mengarahkan semua path ke `/api`; `frontend/vercel.json` mengarahkan SPA ke `/index.html`. `server.js` membuat listener/socket, sehingga kompatibilitas full Socket.IO dengan deployment serverless harus diverifikasi pada target deploy. Database pool SSL mematikan reject unauthorized.

Cloudflare Tunnel **NOT FOUND**: tidak ada `cloudflared`, config tunnel, atau dokumentasi perintah pada repository. Jangan menganggap tunnel bagian dari deployment yang sudah terpasang. Troubleshooting dasar: cek env names tanpa mencetak nilainya, konektivitas DB, origin CORS, base URL frontend, callback webhook Midtrans, serta direktori `/tmp/uploads/chat` pada Vercel. Rujukan config: `backend/src`, `frontend/vite.config.js`, kedua `vercel.json`.


---

# 12 â€” Panduan pengembangan

## Struktur dan perintah

| Area | Perintah dari direktori terkait |
|---|---|
| Frontend development | `npm run dev` |
| Frontend production build | `npm run build` |
| Frontend lint | `npm run lint` |
| Backend development | `npm run dev` |
| Backend start | `npm start` |
| Backend seed | `npm run seed` |

Backend test script saat ini hanya mengembalikan pesan â€œno test specifiedâ€ dan exit nonzero; test suite tidak ditemukan. API route ditulis di `backend/src/routes`; handler dan query berdampingan di `controllers`; halaman didefinisikan di `frontend/src/App.jsx`; API client di `frontend/src/services/api.js`; schema referensi `desakita.sql`.

## Alur perubahan yang disarankan

Telusuri route â†’ handler â†’ tabel dan pemanggil frontend sebelum mengubah perilaku. Pertahankan SQL berparameter, cek role sekaligus kepemilikan record pada server, dan dokumentasikan perubahan schema yang kompatibel. Untuk integrasi, pastikan konfigurasi lingkungan tersedia tanpa menanam secret di source. README root masih bawaan template sehingga bukan panduan project.

## Temuan lintas dokumen

| Temuan | Status |
|---|---|
| Keranjang persisten hanya di localStorage | VERIFIED |
| Moderasi UMKM tidak memiliki route admin yang tampak | NOT FOUND pada route saat audit |
| Route seller UMKM kebanyakan memerlukan JWT; role penjual tidak selalu ditegakkan di route | VERIFIED; cek kepemilikan pada controller |
| Cloudflare Tunnel tidak dikonfigurasi dalam repo | NOT FOUND |
| Schema merupakan dump plus ALTER, bukan migration terkelola | VERIFIED |
| Status database live belum dibandingkan dengan SQL | PARTIALLY VERIFIED |
| Test suite tidak ada dan backend npm test placeholder | VERIFIED |
| README root tidak menjelaskan aplikasi | VERIFIED |

Dokumentasi ini tidak mengubah source code aplikasi. Untuk menambah API, perbarui route/controller, frontend service bila dipakai, lalu referensi [API](05-api-reference.md) dan proses terkait.


---
