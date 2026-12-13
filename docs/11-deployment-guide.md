# 11 — Deployment dan konfigurasi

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
