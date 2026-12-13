/**
 * ============================================================================
 * FILE: db/database.js
 * DESKRIPSI: Pengelola koneksi & query Database MySQL (XAMPP / MariaDB)
 * menggunakan mysql2/promise untuk menyimpan data pengguna, produk,
 * transaksi kasir, serta jejak audit keamanan (A5).
 * ============================================================================
 */

import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import { getInitialAuditLogs, getSeedUsers, initialShoes } from './seed.js';

const DB_CONFIG = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'db_kasir_nike',
  waitForConnections: true,
  connectionLimit: 10
};

class Database {
  constructor() {
    this.pool = null;
  }

  /**
   * Menginisialisasi koneksi pool MySQL, memastikan database & tabel tersedia,
   * serta mengisi data awal (seed) jika tabel masih kosong.
   */
  async init() {
    if (this.pool) return;

    // Pastikan database ada terlebih dahulu sebelum membuat pool ke DB_NAME
    const bootstrapConn = await mysql.createConnection({
      host: DB_CONFIG.host,
      port: DB_CONFIG.port,
      user: DB_CONFIG.user,
      password: DB_CONFIG.password
    });

    await bootstrapConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${DB_CONFIG.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await bootstrapConn.end();

    this.pool = mysql.createPool(DB_CONFIG);

    await this.ensureSchema();
    await this.seedIfEmpty();
    console.log(`Terhubung ke MySQL (${DB_CONFIG.host}:${DB_CONFIG.port}/${DB_CONFIG.database})`);
  }

  /**
   * Membuat seluruh tabel yang dibutuhkan apabila belum ada di MySQL
   */
  async ensureSchema() {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(50) PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(100) NOT NULL,
        role ENUM('admin', 'cashier') NOT NULL DEFAULT 'cashier',
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(20) PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        brand VARCHAR(50) NOT NULL DEFAULT 'Nike',
        price INT NOT NULL,
        image VARCHAR(500) NULL
      )
    `);

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS product_sizes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        product_id VARCHAR(20) NOT NULL,
        size VARCHAR(10) NOT NULL,
        stock INT NOT NULL DEFAULT 0,
        UNIQUE KEY uq_product_size (product_id, size),
        CONSTRAINT fk_product_sizes_product
          FOREIGN KEY (product_id) REFERENCES products(id)
          ON DELETE CASCADE
      )
    `);

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id VARCHAR(50) PRIMARY KEY,
        receipt_no VARCHAR(30) NOT NULL UNIQUE,
        cashier_id VARCHAR(50) NOT NULL,
        cashier_name VARCHAR(100) NOT NULL,
        cashier_role VARCHAR(30) NOT NULL,
        customer_name VARCHAR(100) NOT NULL DEFAULT 'Pelanggan Umum',
        total INT NOT NULL,
        amount_paid INT NOT NULL,
        change_amount INT NOT NULL,
        payment_method VARCHAR(30) NOT NULL DEFAULT 'TUNAI',
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_transactions_cashier
          FOREIGN KEY (cashier_id) REFERENCES users(id)
      )
    `);

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS transaction_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        transaction_id VARCHAR(50) NOT NULL,
        product_id VARCHAR(20) NOT NULL,
        product_name VARCHAR(150) NOT NULL,
        size VARCHAR(10) NOT NULL,
        price INT NOT NULL,
        quantity INT NOT NULL,
        subtotal INT NOT NULL,
        CONSTRAINT fk_items_transaction
          FOREIGN KEY (transaction_id) REFERENCES transactions(id)
          ON DELETE CASCADE,
        CONSTRAINT fk_items_product
          FOREIGN KEY (product_id) REFERENCES products(id)
      )
    `);

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id VARCHAR(60) PRIMARY KEY,
        timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        actor VARCHAR(50) NOT NULL DEFAULT 'anonymous',
        role VARCHAR(30) NOT NULL DEFAULT 'Public',
        category_5a VARCHAR(50) NOT NULL,
        action VARCHAR(60) NOT NULL,
        status VARCHAR(20) NOT NULL,
        severity VARCHAR(20) NOT NULL DEFAULT 'INFO',
        description TEXT NOT NULL
      )
    `);
  }

  /**
   * Mengisi data awal jika tabel users, products, atau audit_logs masih kosong
   */
  async seedIfEmpty() {
    const [[userCount]] = await this.pool.query('SELECT COUNT(*) AS cnt FROM users');
    if (userCount.cnt === 0) {
      for (const u of getSeedUsers()) {
        await this.pool.query(
          'INSERT INTO users (id, username, password, name, role) VALUES (?, ?, ?, ?, ?)',
          [u.id, u.username, u.password, u.name, u.role]
        );
      }
    } else {
      // Pastikan hash akun bawaan valid
      const [rows] = await this.pool.query("SELECT username, password FROM users WHERE username IN ('admin', 'kasir')");
      const adminRow = rows.find(r => r.username === 'admin');
      const kasirRow = rows.find(r => r.username === 'kasir');
      if (!adminRow || !kasirRow || !bcrypt.compareSync('admin123', adminRow.password) || !bcrypt.compareSync('kasir123', kasirRow.password)) {
        for (const u of getSeedUsers()) {
          await this.pool.query(
            `INSERT INTO users (id, username, password, name, role) VALUES (?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE password = VALUES(password), name = VALUES(name), role = VALUES(role)`,
            [u.id, u.username, u.password, u.name, u.role]
          );
        }
      }
    }

    const [[prodCount]] = await this.pool.query('SELECT COUNT(*) AS cnt FROM products');
    if (prodCount.cnt === 0) {
      for (const p of initialShoes) {
        await this.pool.query(
          'INSERT INTO products (id, name, brand, price, image) VALUES (?, ?, ?, ?, ?)',
          [p.id, p.name, p.brand, p.price, p.image]
        );
        for (const s of p.sizes) {
          await this.pool.query(
            'INSERT INTO product_sizes (product_id, size, stock) VALUES (?, ?, ?)',
            [p.id, s.size, s.stock]
          );
        }
      }
    }

    const [[auditCount]] = await this.pool.query('SELECT COUNT(*) AS cnt FROM audit_logs');
    if (auditCount.cnt === 0) {
      for (const l of getInitialAuditLogs()) {
        await this.pool.query(
          `INSERT INTO audit_logs (id, timestamp, actor, role, category_5a, action, status, severity, description)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [l.id, new Date(l.timestamp), l.actor, l.role, l.category5A, l.action, l.status, l.severity, l.description]
        );
      }
    }
  }

  /**
   * Mencari pengguna berdasarkan username (case-insensitive)
   */
  async findUserByUsername(username) {
    if (!username || typeof username !== 'string') return null;
    const [rows] = await this.pool.query(
      'SELECT id, username, password, name, role FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1',
      [username]
    );
    return rows[0] || null;
  }

  /**
   * Mencari pengguna berdasarkan ID unik
   */
  async findUserById(id) {
    if (!id || typeof id !== 'string') return null;
    const [rows] = await this.pool.query(
      'SELECT id, username, password, name, role FROM users WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] || null;
  }

  /**
   * Mengambil seluruh daftar sepatu Nike beserta stok per ukuran
   */
  async getProducts() {
    const [products] = await this.pool.query('SELECT id, name, brand, price, image FROM products ORDER BY id ASC');
    const [sizes] = await this.pool.query('SELECT product_id, size, stock FROM product_sizes ORDER BY size ASC');

    const sizeMap = new Map();
    for (const s of sizes) {
      if (!sizeMap.has(s.product_id)) sizeMap.set(s.product_id, []);
      sizeMap.get(s.product_id).push({ size: s.size, stock: Number(s.stock) });
    }

    return products.map(p => ({
      id: p.id,
      name: p.name,
      brand: p.brand,
      price: Number(p.price),
      image: p.image,
      sizes: sizeMap.get(p.id) || []
    }));
  }

  /**
   * Mencari satu produk sepatu berdasarkan ID produk (contoh: 'NK-01')
   */
  async getProductById(id) {
    const [products] = await this.pool.query('SELECT id, name, brand, price, image FROM products WHERE id = ? LIMIT 1', [id]);
    if (!products[0]) return null;
    const [sizes] = await this.pool.query(
      'SELECT size, stock FROM product_sizes WHERE product_id = ? ORDER BY size ASC',
      [id]
    );
    return {
      ...products[0],
      price: Number(products[0].price),
      sizes: sizes.map(s => ({ size: s.size, stock: Number(s.stock) }))
    };
  }

  /**
   * Menambahkan produk sepatu Nike baru beserta stok per ukuran ke MySQL (Khusus Admin)
   */
  async createProduct({ id, name, brand = 'Nike', price, image, sizes }) {
    const conn = await this.pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query(
        'INSERT INTO products (id, name, brand, price, image) VALUES (?, ?, ?, ?, ?)',
        [id, name, brand, Number(price), image || null]
      );
      for (const s of sizes) {
        await conn.query(
          'INSERT INTO product_sizes (product_id, size, stock) VALUES (?, ?, ?)',
          [id, String(s.size), Math.max(0, Number(s.stock || 0))]
        );
      }
      await conn.commit();
      return this.getProductById(id);
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  /**
   * Memperbarui harga dan stok ukuran produk di MySQL (Khusus Admin)
   */
  async updateProduct(id, { price, sizes }) {
    const conn = await this.pool.getConnection();
    try {
      await conn.beginTransaction();
      const [existing] = await conn.query('SELECT id FROM products WHERE id = ? LIMIT 1', [id]);
      if (!existing[0]) {
        await conn.rollback();
        return null;
      }

      if (price !== undefined) {
        await conn.query('UPDATE products SET price = ? WHERE id = ?', [Number(price), id]);
      }

      if (Array.isArray(sizes)) {
        for (const s of sizes) {
          await conn.query(
            `INSERT INTO product_sizes (product_id, size, stock) VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE stock = VALUES(stock)`,
            [id, String(s.size), Math.max(0, Number(s.stock || 0))]
          );
        }
      }

      await conn.commit();
      return this.getProductById(id);
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  /**
   * Mengambil daftar seluruh transaksi beserta item-itemnya
   */
  async getTransactions() {
    const [txRows] = await this.pool.query('SELECT * FROM transactions ORDER BY created_at DESC');
    if (txRows.length === 0) return [];

    const [itemRows] = await this.pool.query('SELECT * FROM transaction_items');
    const itemsMap = new Map();
    for (const item of itemRows) {
      if (!itemsMap.has(item.transaction_id)) itemsMap.set(item.transaction_id, []);
      itemsMap.get(item.transaction_id).push({
        productId: item.product_id,
        name: item.product_name,
        size: item.size,
        price: Number(item.price),
        quantity: Number(item.quantity),
        subtotal: Number(item.subtotal)
      });
    }

    return txRows.map(tx => ({
      id: tx.receipt_no,
      createdAt: tx.created_at instanceof Date ? tx.created_at.toISOString() : tx.created_at,
      cashierId: tx.cashier_id,
      cashierName: tx.cashier_name,
      cashierRole: tx.cashier_role,
      customerName: tx.customer_name,
      total: Number(tx.total),
      amountPaid: Number(tx.amount_paid),
      change: Number(tx.change_amount),
      paymentMethod: tx.payment_method,
      items: itemsMap.get(tx.id) || []
    }));
  }

  /**
   * Mengambil informasi profil toko
   */
  getSettings() {
    return {
      storeName: 'Nike Luxury Store POS',
      address: 'Jl. Sudirman No. 45, Jakarta',
      phone: '0812-3456-7890'
    };
  }

  /**
   * Menyimpan transaksi baru secara atomik (SQL Transaction), memotong stok sepatu,
   * serta mencatat aktivitas ke Audit Trail (Pilar A5: Accounting / Non-Repudiation).
   */
  async createTransaction(txData) {
    const conn = await this.pool.getConnection();
    const now = new Date();
    let invoiceId;

    try {
      await conn.beginTransaction();

      const [[maxRow]] = await conn.query(
        "SELECT COALESCE(MAX(CAST(SUBSTRING(receipt_no, 6) AS UNSIGNED)), 0) AS max_seq FROM transactions"
      );
      const seq = String(Number(maxRow.max_seq) + 1).padStart(3, '0');
      invoiceId = `NOTA-${seq}`;
      const txPk = `${invoiceId}-${Date.now()}`;

      // Kurangi stok secara atomik dengan row lock (FOR UPDATE)
      if (txData.items && Array.isArray(txData.items)) {
        for (const item of txData.items) {
          const [sizeRows] = await conn.query(
            'SELECT id, stock FROM product_sizes WHERE product_id = ? AND size = ? FOR UPDATE',
            [item.productId, String(item.size)]
          );
          if (!sizeRows[0] || sizeRows[0].stock < item.quantity) {
            throw new Error(`Stok '${item.name}' ukuran EU ${item.size} tidak mencukupi.`);
          }
          await conn.query(
            'UPDATE product_sizes SET stock = stock - ? WHERE id = ?',
            [item.quantity, sizeRows[0].id]
          );
        }
      }

      await conn.query(
        `INSERT INTO transactions
         (id, receipt_no, cashier_id, cashier_name, cashier_role, customer_name, total, amount_paid, change_amount, payment_method, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          txPk,
          invoiceId,
          txData.cashierId,
          txData.cashierName,
          txData.cashierRole,
          txData.customerName || 'Pelanggan Umum',
          txData.total,
          txData.amountPaid,
          txData.change,
          txData.paymentMethod || 'TUNAI',
          now
        ]
      );

      if (txData.items && Array.isArray(txData.items)) {
        for (const item of txData.items) {
          await conn.query(
            `INSERT INTO transaction_items
             (transaction_id, product_id, product_name, size, price, quantity, subtotal)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [txPk, item.productId, item.name, String(item.size), item.price, item.quantity, item.subtotal]
          );
        }
      }

      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    await this.addAuditLog({
      actor: txData.cashierName || 'Staff Kasir',
      role: txData.cashierRole === 'admin' ? 'Administrator' : 'Staff Kasir',
      category5A: 'Accounting',
      action: 'TRANSACTION_CHECKOUT',
      status: 'SUCCESS',
      severity: 'INFO',
      description: `Kasir menyelesaikan transaksi nota ${invoiceId} dengan total Rp ${Number(txData.total || 0).toLocaleString('id-ID')}`
    });

    return {
      id: invoiceId,
      createdAt: now.toISOString(),
      ...txData
    };
  }

  /**
   * Menambahkan satu baris catatan baru ke tabel audit_logs (Pilar A5: Auditing)
   */
  async addAuditLog({ actor, role, category5A, action, status, severity = 'INFO', description }) {
    const logEntry = {
      id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date(),
      actor: actor || 'anonymous',
      role: role || 'Public',
      category5A: category5A || 'Authentication',
      action: action || 'EVENT',
      status: status || 'SUCCESS',
      severity: severity || 'INFO',
      description: description || ''
    };

    try {
      await this.pool.query(
        `INSERT INTO audit_logs (id, timestamp, actor, role, category_5a, action, status, severity, description)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          logEntry.id,
          logEntry.timestamp,
          logEntry.actor,
          logEntry.role,
          logEntry.category5A,
          logEntry.action,
          logEntry.status,
          logEntry.severity,
          logEntry.description
        ]
      );
    } catch (e) {
      console.error('Error saving audit log to MySQL:', e);
    }

    return {
      ...logEntry,
      timestamp: logEntry.timestamp.toISOString()
    };
  }

  /**
   * Mengambil seluruh daftar log audit keamanan dari MySQL
   */
  async getAuditLogs() {
    const [rows] = await this.pool.query('SELECT * FROM audit_logs ORDER BY timestamp DESC');
    return rows.map(l => ({
      id: l.id,
      timestamp: l.timestamp instanceof Date ? l.timestamp.toISOString() : l.timestamp,
      actor: l.actor,
      role: l.role,
      category5A: l.category_5a,
      action: l.action,
      status: l.status,
      severity: l.severity,
      description: l.description
    }));
  }

  /**
   * Mereset log audit kembali ke kondisi awal (seed)
   */
  async resetAuditLogs() {
    await this.pool.query('TRUNCATE TABLE audit_logs');
    for (const l of getInitialAuditLogs()) {
      await this.pool.query(
        `INSERT INTO audit_logs (id, timestamp, actor, role, category_5a, action, status, severity, description)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [l.id, new Date(l.timestamp), l.actor, l.role, l.category5A, l.action, l.status, l.severity, l.description]
      );
    }
    return this.getAuditLogs();
  }
}

export const db = new Database();
