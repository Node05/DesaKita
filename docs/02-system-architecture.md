# 02 — Arsitektur sistem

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
