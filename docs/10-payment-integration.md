# 10 — Pembayaran dan escrow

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
