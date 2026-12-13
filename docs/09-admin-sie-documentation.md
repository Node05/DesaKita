# 09 — Administrator dan SIE

Portal admin memiliki login terpisah di `/admin/login`; challenge, kata sandi, OTP, dan resend endpoint disediakan. Challenge CAPTCHA/nonce, OTP hash dan attempt/expiry ditangani `adminAuth.controller.js`; tabel pendukungnya `admin_login_attempts` dan `admin_login_otps`. Token admin berisi `mfa:true`; middleware menolak pemanggilan admin role tanpa claim tersebut.

| Endpoint | Fungsi |
|---|---|
| `GET /api/admin/sie` | ringkasan eksekutif dan metrik agregat |
| `GET /api/admin/sie/drilldown` | detail terfilter berdasarkan tipe |
| `POST /api/admin/sie/export-log` | simpan metadata export |
| `POST /api/admin/sie/ai-briefing` | briefing berbasis Gemini atau fallback lokal |

Semua route admin dipasang setelah `authenticateToken` dan `authorizeRoles(admin)`. Dashboard frontend terpecah ke overview, UMKM intelligence, product intelligence, financial/operational, AI briefing, dan export. Recharts menampilkan grafik; jsPDF/XLSX berjalan di browser. Sumber: `pages/pages_superadmin/*`, `controllers/admin.controller.js`, `controllers/adminAi.controller.js`, `routes/admin.routes.js`.

Schema mencakup `admin_activity_logs`, `data_export_logs`, `system_settings`, tetapi endpoint untuk mengelola semua tabel tersebut tidak tampak. Export log memang terhubung. **Verifikasi/persetujuan UMKM oleh admin tidak ditemukan sebagai endpoint**; status/field verifikator ada di schema. Karenanya klaim proses administrasi penuh tidak dapat dibuat. Gemini memerlukan `GEMINI_API_KEY`; ketersediaannya runtime tidak diverifikasi.
