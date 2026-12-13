# 07 — Proses bisnis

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
