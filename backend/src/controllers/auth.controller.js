/**
 * ============================================================================
 * FILE: controllers/auth.controller.js
 * DESKRIPSI: Controller yang menangani logika bisnis autentikasi pengguna
 * (pencocokan hash password Bcrypt, pembuatan token JWT, & pencatatan audit login).
 * ============================================================================
 */

import bcrypt from 'bcryptjs';
import { db } from '../db/database.js';
import { generateToken } from '../middlewares/auth.middleware.js';
import { clearLoginAttempts, recordFailedAttempt } from '../middlewares/rateLimiter.middleware.js';

export const authController = {
  /**
   * Memproses login pengguna (POST /api/auth/login)
   */
  login: async (req, res, next) => {
    try {
      const { username, password } = req.body;

      // 1. Cari data pengguna di database berdasarkan username
      const user = await db.findUserByUsername(username);

      // 2. Bandingkan password input dengan hash Bcrypt di database
      const isPasswordValid = user && bcrypt.compareSync(password, user.password);

      // 3. Jika pengguna tidak ditemukan atau password salah
      if (!user || !isPasswordValid) {
        const attemptStatus = await recordFailedAttempt(username);

        // Jika sudah mencapai batas 3 kali gagal, kembalikan status 429 (Terkunci 60 detik)
        if (attemptStatus.locked) {
          return res.status(429).json({
            success: false,
            locked: true,
            remainingSeconds: attemptStatus.remainingSeconds,
            message: `Keamanan Terpicu (A5 Authentication): Terlalu banyak percobaan gagal. Silakan tunggu ${attemptStatus.remainingSeconds} detik.`
          });
        }

        return res.status(401).json({
          success: false,
          message: `Username atau password salah! Sisa percobaan: ${attemptStatus.attemptsLeft} kali.`
        });
      }

      // 4. Jika login berhasil, bersihkan riwayat salah password & buat token JWT baru
      clearLoginAttempts(username);
      const token = generateToken(user);

      // 5. Rekam keberhasilan login ke Audit Trail (Pilar A5: Authentication & Auditing)
      await db.addAuditLog({
        actor: user.username,
        role: user.role === 'admin' ? 'Administrator' : 'Staff Kasir',
        category5A: 'Authentication',
        action: 'AUTH_LOGIN_SUCCESS',
        status: 'SUCCESS',
        severity: 'INFO',
        description: `Autentikasi akun ${user.username} berhasil. Sesi token JWT diterbitkan.`
      });

      return res.json({
        success: true,
        message: 'Login berhasil! Selamat bertugas.',
        token,
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          role: user.role
        }
      });
    } catch (err) {
      return next(err);
    }
  },

  /**
   * Mengambil informasi profil pengguna yang sedang aktif (GET /api/auth/me)
   */
  getProfile: (req, res) => {
    return res.json({
      success: true,
      user: req.user
    });
  }
};
