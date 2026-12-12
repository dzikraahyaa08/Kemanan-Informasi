/**
 * ============================================================================
 * FILE: db/seed.js
 * DESKRIPSI: Berisi data awal (Seed Data) untuk katalog sepatu (1 Brand: Nike),
 * akun pengguna bawaan (Admin & Kasir dengan password ter-enkripsi Bcrypt),
 * serta data awal log audit keamanan A5.
 * ============================================================================
 */

import bcrypt from 'bcryptjs';

// Data katalog awal sepatu khusus 1 brand (Nike) beserta stok per ukuran (EU 40-43)
export const initialShoes = [
  {
    id: 'NK-01',
    name: "Nike Air Force 1 '07 White",
    brand: 'Nike',
    price: 1549000,
    sizes: [
      { size: '40', stock: 10 },
      { size: '41', stock: 12 },
      { size: '42', stock: 15 },
      { size: '43', stock: 8 }
    ],
    image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'NK-02',
    name: "Nike Dunk Low Retro 'Panda'",
    brand: 'Nike',
    price: 1850000,
    sizes: [
      { size: '40', stock: 8 },
      { size: '41', stock: 14 },
      { size: '42', stock: 10 },
      { size: '43', stock: 6 }
    ],
    image: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'NK-03',
    name: 'Nike Air Jordan 1 Low',
    brand: 'Nike',
    price: 2199000,
    sizes: [
      { size: '40', stock: 5 },
      { size: '41', stock: 8 },
      { size: '42', stock: 10 },
      { size: '43', stock: 4 }
    ],
    image: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'NK-04',
    name: 'Nike Air Max 90',
    brand: 'Nike',
    price: 1799000,
    sizes: [
      { size: '40', stock: 6 },
      { size: '41', stock: 9 },
      { size: '42', stock: 11 },
      { size: '43', stock: 5 }
    ],
    image: 'https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=600&q=80'
  }
];

/**
 * Membuat daftar akun default dengan password yang sudah di-hash menggunakan Bcrypt
 * (10 putaran salt) sehingga password asli tidak pernah disimpan dalam bentuk teks biasa.
 */
export function getSeedUsers() {
  const salt = bcrypt.genSaltSync(10);
  return [
    {
      id: 'usr_admin',
      username: 'admin',
      password: bcrypt.hashSync('admin123', salt),
      name: 'Administrator',
      role: 'admin'
    },
    {
      id: 'usr_kasir',
      username: 'kasir',
      password: bcrypt.hashSync('kasir123', salt),
      name: 'Staff Kasir',
      role: 'cashier'
    }
  ];
}

/**
 * Membuat data riwayat awal untuk tabel Audit Keamanan (A5)
 */
export function getInitialAuditLogs() {
  const now = Date.now();
  return [
    {
      id: 'LOG-1004',
      timestamp: new Date(now - 60000).toISOString(),
      actor: 'admin',
      role: 'Administrator',
      category5A: 'Auditing',
      action: 'AUDIT_EXPORT_CSV',
      status: 'SUCCESS',
      severity: 'INFO',
      description: 'Administrator mengekspor rekaman Audit Trail ke format CSV'
    },
    {
      id: 'LOG-1003',
      timestamp: new Date(now - 120000).toISOString(),
      actor: 'admin',
      role: 'Administrator',
      category5A: 'Authentication',
      action: 'AUTH_LOGIN_SUCCESS',
      status: 'SUCCESS',
      severity: 'INFO',
      description: 'Autentikasi akun admin berhasil. Sesi token diterbitkan.'
    },
    {
      id: 'LOG-1002',
      timestamp: new Date(now - 180000).toISOString(),
      actor: 'kasir',
      role: 'Staff Kasir',
      category5A: 'Accounting',
      action: 'TRANSACTION_CHECKOUT',
      status: 'SUCCESS',
      severity: 'INFO',
      description: 'Kasir menyelesaikan transaksi nota NOTA-001 dengan total Rp 1.549.000'
    },
    {
      id: 'LOG-1001',
      timestamp: new Date(now - 300000).toISOString(),
      actor: 'system',
      role: 'System Kernel',
      category5A: 'Availability',
      action: 'SYSTEM_INITIALIZED',
      status: 'SUCCESS',
      severity: 'INFO',
      description: 'Inisialisasi sistem Nike Store dan modul keamanan A5 siap beroperasi.'
    }
  ];
}

/**
 * Mengembalikan struktur utuh database awal (users, products, transactions, storeSettings)
 */
export function getInitialDB() {
  return {
    users: getSeedUsers(),
    products: JSON.parse(JSON.stringify(initialShoes)),
    transactions: [],
    storeSettings: {
      storeName: 'Nike Luxury Store POS',
      address: 'Jl. Sudirman No. 45, Jakarta',
      phone: '0812-3456-7890'
    }
  };
}
