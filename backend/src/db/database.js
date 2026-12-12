/**
 * ============================================================================
 * FILE: db/database.js
 * DESKRIPSI: Data Access Layer (Lapisan Akses Data) yang bertugas membaca dan
 * menyimpan data ke file JSON (store.json & audit_log.json).
 * Mengimplementasikan pilar A5: Accounting (pencatatan nota) & Auditing (log).
 * ============================================================================
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { getInitialAuditLogs, getInitialDB, getSeedUsers, initialShoes } from './seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Lokasi file penyimpanan data toko dan log audit keamanan
const DB_PATH = path.join(__dirname, '..', '..', 'data', 'store.json');
const AUDIT_PATH = path.join(__dirname, '..', '..', 'data', 'audit_log.json');

// Pastikan folder 'backend/data' tersedia sebelum membaca/menulis file
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export class Database {
  constructor() {
    this.load();      // Muat data utama toko
    this.loadAudit(); // Muat data jejak audit (Audit Trail)
  }

  /**
   * Memuat data dari store.json. Jika file belum ada atau tidak valid,
   * maka otomatis diinisialisasi menggunakan data awal dari seed.js.
   */
  load() {
    try {
      if (fs.existsSync(DB_PATH)) {
        const raw = fs.readFileSync(DB_PATH, 'utf-8');
        this.data = JSON.parse(raw);

        // Pastikan produk hanya berisi 1 brand (Nike)
        if (!this.data.products || this.data.products.length === 0 || this.data.products.some(p => p.brand !== 'Nike')) {
          this.data = getInitialDB();
          this.save();
          return;
        }

        // Validasi keutuhan hash Bcrypt untuk akun admin dan kasir
        const adminUser = this.data.users?.find(u => u.username === 'admin');
        const kasirUser = this.data.users?.find(u => u.username === 'kasir');
        const needsUserReseed =
          !adminUser ||
          !kasirUser ||
          !bcrypt.compareSync('admin123', adminUser.password) ||
          !bcrypt.compareSync('kasir123', kasirUser.password);

        if (needsUserReseed) {
          this.data.users = getSeedUsers();
          this.save();
        }
      } else {
        this.data = getInitialDB();
        this.save();
      }
    } catch (e) {
      this.data = getInitialDB();
      this.save();
    }
  }

  /**
   * Menyimpan perubahan data toko (produk, stok, transaksi) ke store.json
   */
  save() {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (e) {
      console.error('Error saving database:', e);
    }
  }

  /**
   * Memuat rekaman jejak audit keamanan dari audit_log.json
   */
  loadAudit() {
    try {
      if (fs.existsSync(AUDIT_PATH)) {
        const rawLogs = JSON.parse(fs.readFileSync(AUDIT_PATH, 'utf-8'));
        // Normalisasi struktur log agar setiap atribut A5 selalu terisi
        this.auditLogs = Array.isArray(rawLogs)
          ? rawLogs.map(l => ({
              id: l.id || `LOG-${Date.now()}`,
              timestamp: l.timestamp || new Date().toISOString(),
              actor: l.actor || 'anonymous',
              role: l.role || 'Public',
              category5A: l.category5A || 'Authentication',
              action: l.action || 'EVENT',
              status: l.status || 'SUCCESS',
              severity: l.severity || 'INFO',
              description: l.description || (l.details ? JSON.stringify(l.details) : ''),
              details: l.details || {}
            }))
          : getInitialAuditLogs();
      } else {
        this.auditLogs = getInitialAuditLogs();
        this.saveAudit();
      }
    } catch (e) {
      this.auditLogs = getInitialAuditLogs();
    }
  }

  /**
   * Menyimpan rekaman log audit ke file audit_log.json
   */
  saveAudit() {
    try {
      fs.writeFileSync(AUDIT_PATH, JSON.stringify(this.auditLogs, null, 2), 'utf-8');
    } catch (e) {
      console.error('Error saving audit log:', e);
    }
  }

  /**
   * Mencari pengguna berdasarkan username (case-insensitive)
   */
  findUserByUsername(username) {
    if (!username || typeof username !== 'string') return null;
    return this.data.users.find(u => u.username.toLowerCase() === username.toLowerCase()) || null;
  }

  /**
   * Mencari pengguna berdasarkan ID unik. Mengembalikan null jika tidak ditemukan.
   */
  findUserById(id) {
    if (!id || typeof id !== 'string') return null;
    return this.data.users.find(u => u.id === id) || null;
  }

  /**
   * Mengambil seluruh daftar sepatu Nike
   */
  getProducts() {
    return this.data.products && this.data.products.length > 0 ? this.data.products : initialShoes;
  }

  /**
   * Mencari satu produk sepatu berdasarkan ID produk (contoh: 'NK-01')
   */
  getProductById(id) {
    return this.getProducts().find(p => p.id === id) || null;
  }

  /**
   * Mengambil daftar seluruh transaksi yang pernah dilakukan
   */
  getTransactions() {
    return this.data.transactions || [];
  }

  /**
   * Mengambil informasi profil toko
   */
  getSettings() {
    return this.data.storeSettings || {
      storeName: 'Nike Luxury Store POS',
      address: 'Jl. Sudirman No. 45, Jakarta',
      phone: '0812-3456-7890'
    };
  }

  /**
   * Menyimpan transaksi baru, memotong stok sepatu sesuai ukuran yang dibeli,
   * serta mencatat aktivitas ke Audit Trail (Pilar A5: Accounting / Non-Repudiation).
   */
  createTransaction(txData) {
    const seq = String((this.data.transactions || []).length + 1).padStart(3, '0');
    const invoiceId = `NOTA-${seq}`;

    // Kurangi stok fisik di database untuk setiap sepatu yang dibeli
    if (txData.items && Array.isArray(txData.items)) {
      for (const item of txData.items) {
        const product = this.getProductById(item.productId);
        if (product && product.sizes) {
          const sizeObj = product.sizes.find(s => String(s.size) === String(item.size));
          if (sizeObj) {
            sizeObj.stock = Math.max(0, sizeObj.stock - item.quantity);
          }
        }
      }
    }

    // Bentuk objek nota transaksi lengkap dengan timestamp
    const newTx = {
      id: invoiceId,
      createdAt: new Date().toISOString(),
      ...txData
    };

    if (!this.data.transactions) this.data.transactions = [];
    this.data.transactions.unshift(newTx);
    this.save();

    // Catat transaksi ke dalam log audit (Pilar A5: Accounting)
    this.addAuditLog({
      actor: txData.cashierName || 'Staff Kasir',
      role: txData.cashierRole === 'admin' ? 'Administrator' : 'Staff Kasir',
      category5A: 'Accounting',
      action: 'TRANSACTION_CHECKOUT',
      status: 'SUCCESS',
      severity: 'INFO',
      description: `Kasir menyelesaikan transaksi nota ${invoiceId} dengan total Rp ${Number(txData.total || 0).toLocaleString('id-ID')}`,
      details: { invoiceId, total: txData.total, itemCount: txData.items?.length }
    });

    return newTx;
  }

  /**
   * Menambahkan satu baris catatan baru ke Audit Trail (Pilar A5: Auditing)
   */
  addAuditLog({ actor, role, category5A, action, status, severity = 'INFO', description, details = {} }) {
    const logEntry = {
      id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      actor: actor || 'anonymous',
      role: role || 'Public',
      category5A: category5A || 'Authentication',
      action: action || 'EVENT',
      status: status || 'SUCCESS',
      severity: severity || 'INFO',
      description: description || '',
      details
    };
    if (!this.auditLogs) this.auditLogs = [];
    this.auditLogs.unshift(logEntry);
    this.saveAudit();
    return logEntry;
  }

  /**
   * Mengambil seluruh daftar log audit keamanan
   */
  getAuditLogs() {
    if (!this.auditLogs || this.auditLogs.length === 0) {
      this.auditLogs = getInitialAuditLogs();
      this.saveAudit();
    }
    return this.auditLogs;
  }

  /**
   * Mereset log audit kembali ke kondisi awal (seed)
   */
  resetAuditLogs() {
    this.auditLogs = getInitialAuditLogs();
    this.saveAudit();
    return this.auditLogs;
  }
}

export const db = new Database();
