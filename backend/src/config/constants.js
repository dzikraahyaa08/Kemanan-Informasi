/**
 * ============================================================================
 * FILE: config/constants.js
 * DESKRIPSI: Menyimpan seluruh konfigurasi dan konstanta utama aplikasi secara
 * terpusat (Clean Code) agar mudah dikelola dan tidak terjadi hardcode berulang.
 * ============================================================================
 */

// Port server backend (default: 5000)
export const PORT = process.env.PORT || 5000;

// Kunci rahasia (Secret Key) untuk menandatangani dan memverifikasi token JWT
export const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_pos_key_2026';

// Masa berlaku token sesi login (7 hari) - Pilar A5: Administration / Session Management
export const JWT_EXPIRES_IN = '7d';

// Batas maksimal salah password sebelum akun dikunci (3 kali) - Pilar A5: Authentication
export const MAX_LOGIN_ATTEMPTS = 3;

// Durasi penguncian akun (Lockout) saat terkena Brute-Force (60 detik = 60.000 ms)
export const LOCKOUT_DURATION_MS = 60 * 1000;

// Daftar metode pembayaran yang diizinkan (Whitelist validasi transaksi)
export const ALLOWED_PAYMENT_METHODS = ['Tunai', 'QRIS', 'Debit'];

// Daftar tingkat bahaya log yang diizinkan (Whitelist filter Audit A5)
export const ALLOWED_SEVERITIES = ['Semua Tingkat', 'INFO', 'WARNING', 'CRITICAL'];

// Daftar 5 kategori pilar keamanan A5 yang diizinkan pada filter Audit Trail
export const ALLOWED_5A_CATEGORIES = [
  'Semua Kategori',
  'Authentication',
  'Authorization',
  'Accounting',
  'Auditing',
  'Availability'
];
