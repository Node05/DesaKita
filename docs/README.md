# Dokumentasi teknis DesaKita

Dokumentasi ini disusun dari repository. **VERIFIED** berarti terlihat pada source/schema; **PARTIALLY VERIFIED** berarti kode terkait ada namun integrasi runtime/cakupan belum teruji; **NOT FOUND** berarti tidak ditemukan. `.env` tidak dibaca dan nilai rahasia tidak disalin. Schema live tidak diinspeksi.

| Dokumen | Cakupan |
|---|---|
| [01 Ikhtisar](01-project-overview.md) | fitur dan struktur |
| [02 Arsitektur](02-system-architecture.md) | komponen dan aliran data |
| [03 Database](03-database-design.md) | tabel, FK, constraint |
| [04 Backend](04-backend-documentation.md) | modul server |
| [05 API](05-api-reference.md) | seluruh route |
| [06 Frontend](06-frontend-documentation.md) | halaman dan integrasi |
| [07 Proses bisnis](07-business-process.md) | alur utama |
| [08 Keamanan](08-authentication-security.md) | kontrol dan temuan |
| [09 Admin/SIE](09-admin-sie-documentation.md) | portal admin |
| [10 Pembayaran](10-payment-integration.md) | Midtrans dan escrow |
| [11 Deployment](11-deployment-guide.md) | setup dan konfigurasi |
| [12 Pengembangan](12-development-guide.md) | panduan kerja |

Referensi utama: `backend/src`, `frontend/src`, `desakita.sql`, manifest package dan konfigurasi deploy. README root masih template Vite. Cloudflare Tunnel tidak ditemukan. Tidak ditemukan migration terkelola, OpenAPI, automated test, atau service layer.
