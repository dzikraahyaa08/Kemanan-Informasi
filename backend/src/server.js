/**
 * ============================================================================
 * FILE: server.js
 * DESKRIPSI: Titik masuk utama (Entry Point) aplikasi Backend Node.js Express.
 * Menginisialisasi middleware global, menghubungkan Central Router (/api),
 * menyajikan file statis Frontend Vue.js, dan memasang Global Error Handler.
 * ============================================================================
 */

import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { PORT } from './config/constants.js';
import { db } from './db/database.js';
import apiRouter from './routes/index.js';
import { globalErrorHandler, notFoundHandler } from './middlewares/error.middleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// 1. Middleware Dasar: Mengizinkan akses CORS & mem-parsing body berformat JSON
app.use(cors());
app.use(express.json());

// 2. Hubungkan seluruh route API di bawah prefix '/api'
app.use('/api', apiRouter);

// 3. Tangani request ke endpoint '/api/*' yang tidak terdaftar dengan error 404 JSON
app.use('/api/*', notFoundHandler);

// 4. Sajikan hasil build Frontend Vue.js (Single Page Application)
const frontendDist = path.join(__dirname, '..', '..', 'frontend', 'dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

// 5. Middleware Penanganan Error Global (mencegah kebocoran stack trace)
app.use(globalErrorHandler);

// 6. Inisialisasi koneksi MySQL lalu jalankan server pada port yang ditentukan (default: 5000)
db.init()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server Kasir & A5 berjalan di: http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('Gagal terhubung ke database MySQL XAMPP:', err.message);
    process.exit(1);
  });
