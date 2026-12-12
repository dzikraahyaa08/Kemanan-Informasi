/**
 * ============================================================================
 * FILE: middlewares/rateLimiter.middleware.js
 * DESKRIPSI: Middleware proteksi serangan Brute-Force pada proses Login.
 * Jika pengguna salah memasukkan password sebanyak 3 kali (MAX_LOGIN_ATTEMPTS),
 * akun akan dikunci sementara selama 60 detik (LOCKOUT_DURATION_MS).
 * Mengimplementasikan Pilar A5: Authentication & Availability.
 * ============================================================================
 */

import { LOCKOUT_DURATION_MS, MAX_LOGIN_ATTEMPTS } from '../config/constants.js';
import { db } from '../db/database.js';

// Map di memori untuk menyimpan jumlah percobaan gagal per username
const loginAttempts = new Map();

function normalizeKey(username) {
  return String(username || 'unknown').trim().toLowerCase();
}

/**
 * Middleware: Mengecek apakah akun yang mencoba login sedang dalam masa penguncian (Lockout).
 * Jika masih terkunci, langsung hentikan request dengan status HTTP 429 (Too Many Requests).
 */
export function checkLoginLockout(req, res, next) {
  const userKey = normalizeKey(req.body?.username);
  const record = loginAttempts.get(userKey);
  const now = Date.now();

  // Jika waktu sekarang masih di bawah batas waktu kunci (lockedUntil)
  if (record && record.lockedUntil > now) {
    const remainingSeconds = Math.ceil((record.lockedUntil - now) / 1000);
    return res.status(429).json({
      success: false,
      locked: true,
      remainingSeconds,
      message: `Keamanan Terpicu (A5 Authentication): Terlalu banyak percobaan gagal. Silakan tunggu ${remainingSeconds} detik.`
    });
  }

  // Jika masa penguncian 60 detik sudah lewat, bersihkan catatan kegagalan sebelumnya
  if (record && record.lockedUntil > 0 && record.lockedUntil <= now) {
    loginAttempts.delete(userKey);
  }

  next();
}

/**
 * Mencatat kegagalan login. Jika sudah mencapai 3 kali gagal, aktifkan Lockout 60 detik
 * dan rekam insiden tingkat CRITICAL ke dalam Audit Trail.
 */
export async function recordFailedAttempt(username) {
  const userKey = normalizeKey(username);
  const now = Date.now();
  const current = loginAttempts.get(userKey) || { count: 0, lockedUntil: 0 };
  current.count += 1;

  const isCritical = current.count >= MAX_LOGIN_ATTEMPTS;

  // Catat kegagalan password ke dalam Audit Trail
  await db.addAuditLog({
    actor: username,
    role: 'Public',
    category5A: 'Authentication',
    action: 'AUTH_LOGIN_FAILED',
    status: 'FAILED',
    severity: isCritical ? 'CRITICAL' : 'WARNING',
    description: `Percobaan login gagal untuk user '${username}' (Percobaan ke-${current.count})`
  });

  // Jika gagal ke-3 kalinya, kunci akun selama 60 detik
  if (isCritical) {
    current.lockedUntil = now + LOCKOUT_DURATION_MS;
    const lockSeconds = Math.ceil(LOCKOUT_DURATION_MS / 1000);
    loginAttempts.set(userKey, current);

    await db.addAuditLog({
      actor: username,
      role: 'Public',
      category5A: 'Authentication',
      action: 'AUTH_LOCKOUT_TRIGGERED',
      status: 'FAILED',
      severity: 'CRITICAL',
      description: `Keamanan Terpicu (A5 Authentication): Akun '${username}' dikunci selama ${lockSeconds} detik karena ${MAX_LOGIN_ATTEMPTS}x percobaan gagal.`
    });

    return { locked: true, remainingSeconds: lockSeconds, attemptsLeft: 0 };
  }

  loginAttempts.set(userKey, current);
  return {
    locked: false,
    remainingSeconds: 0,
    attemptsLeft: MAX_LOGIN_ATTEMPTS - current.count
  };
}

/**
 * Menghapus catatan gagal login ketika pengguna berhasil masuk dengan benar
 */
export function clearLoginAttempts(username) {
  loginAttempts.delete(normalizeKey(username));
}
