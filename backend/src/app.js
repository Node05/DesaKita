const path = require('path');
const express = require('express');
const cors = require('cors');
const apiRoutes = require('./routes');
const { getAllowedOrigins, isOriginAllowed } = require('./socket/chat.socket');

const app = express();
const allowedOrigins = getAllowedOrigins();

// CORS terbatas ke origin aplikasi yang diizinkan
app.use(
  cors({
    origin: (origin, callback) => {
      if (isOriginAllowed(origin, allowedOrigins)) {
        return callback(null, true);
      }
      return callback(new Error('Origin tidak diizinkan oleh kebijakan CORS.'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

// Keamanan Error Handling (BUG-03): sembunyikan field `detail` internal pada response 5xx di production
app.use((req, res, next) => {
  const originalJson = res.json.bind(res);
  res.json = (body) => {
    if (
      process.env.NODE_ENV === 'production' &&
      res.statusCode >= 500 &&
      body &&
      typeof body === 'object' &&
      !Array.isArray(body) &&
      'detail' in body
    ) {
      const sanitized = { ...body };
      delete sanitized.detail;
      return originalJson(sanitized);
    }
    return originalJson(body);
  };
  next();
});

const CHAT_UPLOAD_DIR = process.env.VERCEL
  ? '/tmp/uploads/chat'
  : path.resolve(__dirname, '../uploads/chat');

// Static serving untuk lampiran gambar chat dengan header aman
app.use(
  '/uploads/chat',
  (req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', 'inline');
    next();
  },
  express.static(CHAT_UPLOAD_DIR)
);

// Route cek server
app.get('/', (req, res) => {
  res.json({ message: 'API DesaKita aktif dan berjalan!' });
});

// Mount semua API routes
app.use('/api', apiRoutes);

// 404 JSON Handler untuk route API yang tidak dikenal (perbaikan BUG-01)
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Endpoint API tidak ditemukan.' });
});

// Global JSON Error Handler (mencegah kebocoran stack trace / HTML error default)
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Format JSON tidak valid.' });
  }
  if (err && err.message && err.message.includes('CORS')) {
    return res.status(403).json({ error: err.message });
  }
  return res.status(err?.status || 500).json({
    error: 'Terjadi kesalahan pada server. Silakan coba lagi.',
  });
});

module.exports = app;
