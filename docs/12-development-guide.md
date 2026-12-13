# 12 — Panduan pengembangan

## Struktur dan perintah

| Area | Perintah dari direktori terkait |
|---|---|
| Frontend development | `npm run dev` |
| Frontend production build | `npm run build` |
| Frontend lint | `npm run lint` |
| Backend development | `npm run dev` |
| Backend start | `npm start` |
| Backend seed | `npm run seed` |

Backend test script saat ini hanya mengembalikan pesan “no test specified” dan exit nonzero; test suite tidak ditemukan. API route ditulis di `backend/src/routes`; handler dan query berdampingan di `controllers`; halaman didefinisikan di `frontend/src/App.jsx`; API client di `frontend/src/services/api.js`; schema referensi `desakita.sql`.

## Alur perubahan yang disarankan

Telusuri route → handler → tabel dan pemanggil frontend sebelum mengubah perilaku. Pertahankan SQL berparameter, cek role sekaligus kepemilikan record pada server, dan dokumentasikan perubahan schema yang kompatibel. Untuk integrasi, pastikan konfigurasi lingkungan tersedia tanpa menanam secret di source. README root masih bawaan template sehingga bukan panduan project.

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
