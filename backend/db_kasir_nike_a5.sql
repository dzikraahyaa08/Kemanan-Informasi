-- ============================================================================
-- DATABASE: db_kasir_nike (XAMPP / MySQL / MariaDB)
-- Aplikasi Web Kasir Sepatu Nike (KicksVault POS) - Konsep Keamanan A5
-- Cara pakai: Buka phpMyAdmin di XAMPP -> Tab "SQL" -> Paste semua -> klik "Go"
-- ============================================================================

CREATE DATABASE IF NOT EXISTS db_kasir_nike
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE db_kasir_nike;

-- 1. Tabel Users (Password sudah di-hash menggunakan Bcrypt)
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(50) PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  role ENUM('admin', 'cashier') NOT NULL DEFAULT 'cashier',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabel Products (Katalog Sepatu Nike)
CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(20) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  brand VARCHAR(50) NOT NULL DEFAULT 'Nike',
  price INT NOT NULL,
  image VARCHAR(500) NULL
);

-- 3. Tabel Product Sizes (Stok per Ukuran EU 40-43)
CREATE TABLE IF NOT EXISTS product_sizes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id VARCHAR(20) NOT NULL,
  size VARCHAR(10) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  UNIQUE KEY uq_product_size (product_id, size),
  CONSTRAINT fk_product_sizes_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON DELETE CASCADE
);

-- 4. Tabel Transactions (Accountability: terikat ke cashier_id & cashier_name)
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
  payment_method VARCHAR(30) NOT NULL DEFAULT 'Tunai',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_transactions_cashier
    FOREIGN KEY (cashier_id) REFERENCES users(id)
);

-- 5. Tabel Transaction Items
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
);

-- 6. Tabel Audit Logs (Jejak Audit Keamanan A5)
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
);

-- ============================================================================
-- SEED DATA (Sesuai backend/data/store.json)
-- ============================================================================

INSERT INTO users (id, username, password, name, role) VALUES
('usr_admin', 'admin', '$2a$10$FS2i.chZVJF0/5O8KFuUEOWZo0g7Lw6CHkyHdVFEE1Tl4LYkrkIp.', 'Administrator', 'admin'),
('usr_kasir', 'kasir', '$2a$10$FS2i.chZVJF0/5O8KFuUEOFVYu7/iMjY9l0KJIH41EibAZ8UpiD..', 'Staff Kasir', 'cashier')
ON DUPLICATE KEY UPDATE name = VALUES(name), role = VALUES(role);

INSERT INTO products (id, name, brand, price, image) VALUES
('NK-01', 'Nike Air Force 1 ''07 White', 'Nike', 1549000, 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=600&q=80'),
('NK-02', 'Nike Dunk Low Retro ''Panda''', 'Nike', 1850000, 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=600&q=80'),
('NK-03', 'Nike Air Jordan 1 Low', 'Nike', 2199000, 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=600&q=80'),
('NK-04', 'Nike Air Max 90', 'Nike', 1799000, 'https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=600&q=80')
ON DUPLICATE KEY UPDATE name = VALUES(name), price = VALUES(price);

INSERT INTO product_sizes (product_id, size, stock) VALUES
('NK-01', '40', 7), ('NK-01', '41', 11), ('NK-01', '42', 15), ('NK-01', '43', 8),
('NK-02', '40', 1), ('NK-02', '41', 14), ('NK-02', '42', 10), ('NK-02', '43', 6),
('NK-03', '40', 5), ('NK-03', '41', 8),  ('NK-03', '42', 10), ('NK-03', '43', 4),
('NK-04', '40', 6), ('NK-04', '41', 9),  ('NK-04', '42', 11), ('NK-04', '43', 5)
ON DUPLICATE KEY UPDATE stock = VALUES(stock);

INSERT INTO audit_logs (id, timestamp, actor, role, category_5a, action, status, severity, description) VALUES
('LOG-INIT-01', NOW(), 'admin', 'Administrator', 'Authentication', 'AUTH_LOGIN_SUCCESS', 'SUCCESS', 'INFO', 'Autentikasi akun admin berhasil. Sesi token JWT diterbitkan.'),
('LOG-INIT-02', NOW(), 'kasir', 'Staff Kasir', 'Authentication', 'AUTH_LOGIN_SUCCESS', 'SUCCESS', 'INFO', 'Autentikasi akun kasir berhasil. Sesi token JWT diterbitkan.')
ON DUPLICATE KEY UPDATE description = VALUES(description);
