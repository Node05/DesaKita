# 03 — Desain database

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

ENUM: `contact_platform`, `content_status`, `interaction_type`, `product_availability`, `umkm_status`, `user_role`. Constraint: rating 1–5, quantity/payout positif, harga nonnegatif, koordinat terikat rentang, jam buka valid, tanggal pengumuman terurut, tipe pesan/status OTP/format export terbatas. Unique meliputi email, slug toko, kategori, slug produk per toko, order code, satu toko per user, review per user-produk, conversation per buyer-toko, participant, reference payout.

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

## Kecocokan dengan implementasi aplikasi

### Penilaian

**Cocok untuk MVP marketplace UMKM: PARTIALLY VERIFIED / cukup cocok.** Query utama backend memakai tabel dan kolom yang tersedia: `users`, `umkm`, `categories`, `products`, `product_images`, `orders`, `order_items`, `product_reviews`, tabel chat, serta `escrow_payouts`. Relasi produk–toko–kategori, order–item–produk, buyer–conversation–message, dan user–review dapat ditelusuri langsung dari FK serta query controller.

| Area | Kesesuaian | Bukti / catatan |
|---|---|---|
| Auth dan role | Cocok | `users.role`, `is_active`, soft delete, bcrypt/JWT di controller |
| Toko dan katalog | Cocok | FK `umkm.user_id`, `products.umkm_id/category_id`, gambar produk |
| Checkout dan pembayaran | Cocok dengan catatan | `orders` dan `order_items` memuat field yang dipakai payment controller; status masih string bebas |
| Stok | Cocok dengan catatan | `products.stock` dan `orders.stock_deducted` dipakai dalam transaksi payment; constraint stok nonnegatif belum ada |
| Chat | Cocok | conversation unik buyer–UMKM, participants, messages, attachments |
| Review | Cocok | FK order nullable dan unique product-user sesuai controller |
| Seller dashboard/escrow | Cocok dengan catatan | query agregasi dan payout tersedia; transfer bank otomatis tidak dimodelkan |
| SIE | Sebagian cocok | orders, products, UMKM, interactions dan export log dipakai; sebagian tabel admin hanya schema |

### Gap atau risiko schema

1. `orders.payment_status` dan `orders.fulfillment_status` bertipe `VARCHAR` tanpa `CHECK` atau ENUM. Controller bergantung pada nilai seperti `pending`, `verifying`, `paid`, `failed`, `expired`, `perlu_diproses`, `siap_kirim`, `dikirim`, dan `selesai`. Typo dapat menghasilkan data yang tidak dikenali dashboard.
2. `orders.total_amount`, `shipping_cost`, `discount_amount`, `order_items.price`, dan `order_items.subtotal` belum memiliki constraint nonnegatif. `products.stock` juga belum memiliki `CHECK (stock >= 0)`, walaupun controller mengurangi stok dengan `GREATEST`.
3. `order_items.subtotal` tidak dipaksa sama dengan `price * quantity`, dan `orders.total_amount` tidak dipaksa konsisten dengan subtotal, ongkir, dan diskon. Saat ini aturan tersebut berada di controller.
4. Tidak ada trigger database untuk menjaga `updated_at`. Sebagian controller mengisi `updated_at` secara eksplisit, tetapi perubahan langsung atau handler baru dapat melewatkan timestamp.
5. `conversations` unik berdasarkan buyer–UMKM, bukan buyer–UMKM–produk. Ini cocok untuk satu thread per toko, tetapi `product_id` hanya menjadi konteks produk awal dan tidak menjamin seluruh produk yang dibicarakan tercatat.
6. `conversation_participants.participant_role` hanya `VARCHAR` dengan CHECK buyer/seller; database tidak memastikan participant buyer benar-benar pembeli conversation atau participant seller adalah pemilik UMKM. Validasi ini berada di controller/socket.
7. `escrow_payouts.user_id` tidak menetapkan `ON DELETE` secara eksplisit, berbeda dari sebagian besar FK lain. Kebijakan retensi akun perlu ditentukan agar payout historis tidak menghambat penghapusan user.
8. Schema mendefinisikan `umkm_announcements`, `system_settings`, `admin_activity_logs`, dan tabel kontak/jam operasi, tetapi route CRUD untuk announcement, settings, dan admin activity log tidak ditemukan. `umkm_contacts` serta `umkm_operating_hours` terutama dibaca atau diisi seed/controller terbatas. Jadi keberadaan tabel bukan bukti fitur UI lengkap.
9. Tidak ada tabel cart. Ini sesuai implementasi frontend saat ini, tetapi cart lintas perangkat, pemulihan cart, dan audit sebelum checkout belum didukung database.

### Kesimpulan dan prioritas

Untuk kebutuhan saat ini, schema dapat mendukung alur katalog, checkout, pembayaran, chat, review, dashboard seller, dan SIE dasar. Sebelum produksi atau skala lebih besar, prioritas perbaikan adalah: tambahkan constraint/ENUM status order; constraint nonnegatif dan konsistensi nominal; trigger `updated_at`; audit transaction/locking stok; indeks tambahan untuk query order berdasarkan `user_id`, `payment_status`, dan `fulfillment_status`; serta putuskan apakah tabel announcement/settings/audit akan diimplementasikan atau ditandai sebagai future scope.

Penilaian ini berbasis file `desakita.sql` dan pencarian query di `backend/src`; kesamaan dengan database Neon yang sedang berjalan belum diverifikasi.
