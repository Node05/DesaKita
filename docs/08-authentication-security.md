# 08 — Autentikasi dan keamanan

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
