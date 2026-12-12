/**
 * ============================================================================
 * FILE: routes/auth.routes.js
 * DESKRIPSI: Definisi jalur URL (Routing) khusus fitur Autentikasi Pengguna.
 * ============================================================================
 */

import express from 'express';
import { authController } from '../controllers/auth.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { checkLoginLockout } from '../middlewares/rateLimiter.middleware.js';
import { validateLogin } from '../validations/auth.validation.js';

const router = express.Router();

// POST /api/auth/login -> Validasi input -> Cek Lockout Brute-Force -> Proses Login
router.post('/login', validateLogin, checkLoginLockout, authController.login);

// GET /api/auth/me -> Cek Token JWT -> Ambil Profil Pengguna Aktif
router.get('/me', authenticateToken, authController.getProfile);

export default router;
