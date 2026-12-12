/**
 * ============================================================================
 * FILE: middlewares/auth.middleware.js
 * DESKRIPSI: Middleware keamanan untuk memverifikasi JSON Web Token (JWT)
 * dan membatasi hak akses berdasarkan peran pengguna (RBAC).
 * Mengimplementasikan Pilar A5: Authentication, Authorization, & Auditing.
 * ============================================================================
 */

import jwt from 'jsonwebtoken';
import { JWT_EXPIRES_IN, JWT_SECRET } from '../config/constants.js';
import { db } from '../db/database.js';

/**
 * Middleware: Memeriksa apakah setiap request ke API menyertakan Bearer Token JWT yang sah.
 * Jika tidak ada token atau token palsu/kedaluwarsa, akses langsung ditolak (401)
 * dan kejadiannya dicatat ke dalam Audit Log.
 */
export async function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  // 1. Jika tidak membawa token sama sekali
  if (!token) {
    await db.addAuditLog({
      actor: 'anonymous',
      role: 'Public',
      category5A: 'Authentication',
      action: 'AUTH_TOKEN_MISSING',
      status: 'FAILED',
      severity: 'WARNING',
      description: `Akses ditolak ke ${req.originalUrl}: Token autentikasi tidak ditemukan.`
    });
    return res.status(401).json({ success: false, message: 'Akses ditolak. Token tidak ditemukan.' });
  }

  // 2. Verifikasi tanda tangan digital (signature) dan masa berlaku token JWT
  jwt.verify(token, JWT_SECRET, async (err, decoded) => {
    if (err) {
      await db.addAuditLog({
        actor: 'anonymous',
        role: 'Public',
        category5A: 'Authentication',
        action: 'AUTH_TOKEN_INVALID',
        status: 'FAILED',
        severity: 'WARNING',
        description: `Akses ditolak ke ${req.originalUrl}: Token tidak valid atau sesi kedaluwarsa.`
      });
      return res.status(401).json({ success: false, message: 'Sesi login tidak valid atau telah berakhir.' });
    }

    // 3. Pastikan pengguna pemilik token masih terdaftar secara sah di database
    const fullUser = (await db.findUserById(decoded?.id)) || (await db.findUserByUsername(decoded?.username));
    if (!fullUser) {
      await db.addAuditLog({
        actor: decoded?.username || 'unknown',
        role: 'Public',
        category5A: 'Authentication',
        action: 'AUTH_TOKEN_INVALID',
        status: 'FAILED',
        severity: 'WARNING',
        description: `Akses ditolak ke ${req.originalUrl}: Pengguna pada token tidak terdaftar.`
      });
      return res.status(401).json({ success: false, message: 'Pengguna tidak valid. Silakan login kembali.' });
    }

    // 4. Sematkan identitas pengguna yang sah ke objek req.user untuk dipakai controller
    req.user = {
      id: fullUser.id,
      username: fullUser.username,
      name: fullUser.name,
      role: fullUser.role
    };
    next();
  });
}

/**
 * Middleware: Role-Based Access Control (RBAC) - Pilar A5: Authorization.
 * Memastikan hanya role tertentu (misalnya 'admin') yang boleh mengakses suatu fitur.
 */
export function authorizeRoles(...allowedRoles) {
  return async (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      await db.addAuditLog({
        actor: req.user?.username || 'anonymous',
        role: req.user?.role || 'Public',
        category5A: 'Authorization',
        action: 'AUTHZ_ACCESS_DENIED',
        status: 'FAILED',
        severity: 'WARNING',
        description: `Otorisasi ditolak untuk '${req.user?.username || 'anonymous'}' pada endpoint ${req.originalUrl}.`
      });
      return res.status(403).json({ success: false, message: 'Akses ditolak. Peran Anda tidak memiliki izin.' });
    }
    next();
  };
}

/**
 * Fungsi pembantu untuk menerbitkan (sign) token JWT baru saat pengguna berhasil login
 */
export function generateToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}
