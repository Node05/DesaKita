# 05 — Referensi API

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
