# MODUL LENGKAP BAGIAN DATABASE (MYSQL / XAMPP)
## Aplikasi Web Kasir Sepatu Nike (KicksVault POS) — Konsep Keamanan A5

**DBMS:** MySQL / MariaDB (XAMPP)  
**Nama Database:** `db_kasir_nike`  
**Driver Node.js:** `mysql2/promise` (Connection Pool)  
**Berkas Utama:** `backend/src/db/database.js`, `backend/db_kasir_nike_a5.sql`, `backend/src/db/seed.js`  

---

## 1. Poin Inti Aplikasi (`KicksVault Nike Store POS`)

Aplikasi **Web Kasir Sepatu Nike (KicksVault POS)** adalah sistem *Point of Sale* (POS) berbasis web untuk penjualan sepatu Nike original dengan fokus keamanan informasi **Konsep A5**:
- **Teknologi:** Frontend **Vue.js 3** (Vite + Tailwind CSS + Pinia), Backend **Node.js Express**, dan Database **MySQL/MariaDB XAMPP** (`db_kasir_nike`).
- **Pemisahan Peran (`admin` vs `cashier`):**
  - **`admin`** (`admin` / `admin123`): masuk ke `/admin` (kelola harga, tambah produk, kelola stok ukuran EU 40–43, & riwayat transaksi), bisa membuka `/pos` dan `/audit` (Pusat Audit Keamanan A5).
  - **`kasir`** (`kasir` / `kasir123`): masuk ke `/pos` (katalog sepatu Nike, keranjang kasir, kalkulasi kembalian, & cetak struk nota), dan ditolak (**403 Forbidden**) jika memaksa akses `/admin` atau `/audit`.
- **Alur Inti Transaksi Aman:** Katalog & stok diambil dari MySQL &rarr; checkout menghitung ulang harga resmi di server (*Anti Price Tampering*) &rarr; memotong stok secara atomik (`FOR UPDATE`) &rarr; mengikat nota `NOTA-XXX` ke identitas kasir &rarr; mencatat peristiwa ke tabel `audit_logs`.

---

## 2. Pengertian Konsep A5 & Perbedaannya

**Konsep A5 (5A)** adalah 5 pilar utama pengendalian akses dan keamanan informasi agar sistem hanya dapat diakses pihak berwenang, berjalan sesuai aturan, dan setiap aktivitasnya dapat diaudit:

| Pilar A5 | Pertanyaan Kunci | Perbedaan / Fokus Utama | Penerapan di Aplikasi Ini |
|---|---|---|---|
| **1. Authentication** | *"Siapa Anda?"* | Membuktikan keaslian identitas pengguna saat masuk. | Login `username` + `password` (**Bcrypt**), penerbitan **JWT**, dan **Lockout 60 detik** jika 3x salah. |
| **2. Authorization** | *"Apa yang boleh Anda lakukan?"* | Menentukan hak akses fitur berdasarkan peran (*role*). | `admin` boleh akses `/admin` & `/audit`; `kasir` hanya `/pos` (akses fitur admin ditolak **403**). |
| **3. Access Control** | *"Bagaimana aturan ditegakkan?"* | Mengizinkan (*allow*), menolak (*deny*), membatasi (*limit*), dan menjaga integritas data. | Tolak tanpa/palsu token (**401**), batas stok EU 40–43 (`FOR UPDATE`), & hitung ulang harga di server. |
| **4. Accountability** | *"Siapa yang bertanggung jawab?"* | Mengikat setiap transaksi/aksi ke identitas pelaku (*non-repudiation*). | Nota `NOTA-XXX` menyimpan `cashier_id` (FK ke `users`) & `cashier_name` dari token JWT. |
| **5. Auditing** | *"Bagaimana cara memeriksanya?"* | Merekam riwayat aktivitas ke log untuk pemeriksaan & uji keamanan. | Semua event (login, gagal/lockout, 401/403, checkout, ubah stok) tersimpan di tabel `audit_logs` & tampil di `/audit`. |

---

## 3. Arsitektur & Konfigurasi Koneksi Database

Aplikasi terhubung ke server MySQL XAMPP melalui kelas `Database` di `backend/src/db/database.js` menggunakan `mysql2/promise`:
- **Host:** `127.0.0.1` (`DB_HOST`)
- **Port:** `3306` (`DB_PORT`)
- **User:** `root` (`DB_USER`)
- **Password:** kosong `""` (`DB_PASSWORD`)
- **Database:** `db_kasir_nike` (`DB_NAME`)
- **Connection Pool:** `connectionLimit: 10`

Saat aplikasi dijalankan (`npm start`), `backend/src/server.js` memanggil `await db.init()` terlebih dahulu sebelum membuka port `5000`. Fungsi `db.init()` otomatis menjalankan:
1. Membuat database `db_kasir_nike` jika belum ada (`CREATE DATABASE IF NOT EXISTS`).
2. Membentuk seluruh 6 tabel melalui `ensureSchema()`.
3. Mengisi data awal (`seedIfEmpty()`) dari `seed.js` apabila tabel `users`, `products`, atau `audit_logs` masih kosong.

---

## 4. Daftar 6 Tabel pada `db_kasir_nike`

| No | Nama Tabel | Fungsi Utama | Kolom Kunci & Catatan |
|:--:|---|---|---|
| 1 | `users` | Menyimpan akun Admin dan Kasir | `id` (PK), `username` (UNIQUE), `password` (Hash Bcrypt), `name`, `role` (`ENUM('admin','cashier')`), `created_at` |
| 2 | `products` | Menyimpan katalog model sepatu Nike | `id` (PK, contoh `NK-01`), `name`, `brand`, `price`, `image` |
| 3 | `product_sizes` | Menyimpan stok per ukuran sepatu (EU 40–43) | `id` (AI PK), `product_id` (FK &rarr; `products.id`), `size`, `stock`, UNIQUE `(product_id, size)` |
| 4 | `transactions` | Menyimpan header nota transaksi kasir | `id` (PK), `receipt_no` (UNIQUE `NOTA-XXX`), `cashier_id` (FK &rarr; `users.id`), `cashier_name`, `cashier_role`, `customer_name`, `total`, `amount_paid`, `change_amount`, `payment_method`, `created_at` |
| 5 | `transaction_items` | Menyimpan detail item sepatu per transaksi | `id` (AI PK), `transaction_id` (FK &rarr; `transactions.id`), `product_id` (FK &rarr; `products.id`), `product_name`, `size`, `price`, `quantity`, `subtotal` |
| 6 | `audit_logs` | Menyimpan jejak audit keamanan (A5) | `id` (PK), `timestamp`, `actor`, `role`, `category_5a`, `action`, `status`, `severity`, `description` |

---

## 5. Relasi Antar Tabel (Entity Relationship)

```text
[users] 1 ───────────< N [transactions] 1 ───────────< N [transaction_items]
   (id)                  (cashier_id)   (id)             (transaction_id)
                                                               │
                                                               N (product_id)
                                                               │
[products] 1 ─────────< N [product_sizes]                      ▼
   (id)                   (product_id)                    [products] (id)

[audit_logs]  (Tabel independen untuk merekam seluruh aktivitas keamanan A5)
```

**Penjelasan Relasi Foreign Key:**
1. **`product_sizes.product_id` &rarr; `products.id` (`ON DELETE CASCADE`)**: Satu model sepatu memiliki banyak ukuran (EU 40, 41, 42, 43). Jika produk dihapus, stok ukurannya ikut terhapus otomatis.
2. **`transactions.cashier_id` &rarr; `users.id`**: Mengikat setiap transaksi penjualan ke akun kasir/admin yang sah (*Accountability*).
3. **`transaction_items.transaction_id` &rarr; `transactions.id` (`ON DELETE CASCADE`)**: Satu nota transaksi dapat memuat beberapa pasang sepatu.
4. **`transaction_items.product_id` &rarr; `products.id`**: Menghubungkan detail item yang terjual dengan katalog sepatu.

---

## 6. Apa Saja yang Terhubung ke Database?

Seluruh modul backend dan tampilan frontend berkomunikasi dengan `db_kasir_nike` melalui metode di `backend/src/db/database.js`:

| Berkas Backend | Metode `db.*` yang Dipanggil | Tabel yang Diakses | Tujuan |
|---|---|---|---|
| `server.js` | `db.init()` | Semua 6 tabel | Inisialisasi pool MySQL, skema tabel, & data awal saat startup |
| `auth.controller.js` | `findUserByUsername()`, `addAuditLog()` | `users`, `audit_logs` | Verifikasi login Bcrypt & catat `AUTH_LOGIN_SUCCESS` |
| `auth.middleware.js` | `findUserById()`, `findUserByUsername()`, `addAuditLog()` | `users`, `audit_logs` | Validasi pemilik token JWT & catat `AUTH_TOKEN_MISSING/INVALID`, `AUTHZ_ACCESS_DENIED` |
| `rateLimiter.middleware.js` | `addAuditLog()` | `audit_logs` | Catat `AUTH_LOGIN_FAILED` & `AUTH_LOCKOUT_TRIGGERED` (3x salah) |
| `product.controller.js` | `getProducts()`, `getProductById()`, `createProduct()`, `updateProduct()`, `addAuditLog()` | `products`, `product_sizes`, `audit_logs` | Tampilkan katalog di Kasir/Admin, tambah produk baru, & ubah harga/stok |
| `transaction.validation.js` | `getProductById()` | `products`, `product_sizes` | Ambil harga resmi server (*Anti Price Tampering*) & cek stok |
| `transaction.controller.js` | `getTransactions()`, `createTransaction()` | `transactions`, `transaction_items`, `product_sizes`, `audit_logs` | Simpan transaksi atomik, potong stok, & catat `TRANSACTION_CHECKOUT` |
| `audit.controller.js` | `getAuditLogs()`, `resetAuditLogs()`, `addAuditLog()` | `audit_logs` | Tampilkan log di `AuditView.vue`, ekspor CSV, & reset log |

---

## 7. Implementasi Konsep A5 pada Bagian Database

1. **Authentication:**
   - Tabel `users` menyimpan password dalam bentuk hash **Bcrypt** (`$2a$10$...`) hasil `bcrypt.hashSync(..., 10)`, bukan teks polos.
2. **Authorization:**
   - Kolom `role ENUM('admin', 'cashier')` pada tabel `users` membatasi peran yang sah di level database dan dibaca oleh middleware `authorizeRoles('admin')`.
3. **Access Control & Data Integrity:**
   - **Anti SQL Injection:** Seluruh query SQL memakai *parameterized query* (`?`), sehingga input pengguna tidak pernah digabung langsung ke string SQL.
   - **Transaksi Atomik (`FOR UPDATE`):** Pada `createTransaction()`, pemotongan stok dibungkus `conn.beginTransaction()`, `SELECT stock ... FOR UPDATE`, `UPDATE product_sizes`, `INSERT INTO transactions`, dan `INSERT INTO transaction_items` lalu `commit()` (atau `rollback()` jika gagal), sehingga stok tidak pernah minus atau korup.
4. **Accountability:**
   - Kolom `cashier_id` (*Foreign Key* ke `users.id`), `cashier_name`, dan `cashier_role` pada tabel `transactions` memastikan setiap nota `NOTA-XXX` terikat ke kasir yang bertugas.
5. **Auditing:**
   - Tabel `audit_logs` menyimpan seluruh jejak keamanan (`AUTH_LOGIN_SUCCESS`, `AUTH_LOGIN_FAILED`, `AUTH_LOCKOUT_TRIGGERED`, `AUTH_TOKEN_MISSING/INVALID`, `AUTHZ_ACCESS_DENIED`, `TRANSACTION_CHECKOUT`, `PRODUCT_CREATE/UPDATE`, `AUDIT_RESET_LOG`, `AUDIT_EXPORT_CSV`) secara persisten di MySQL.

---

## 8. Cuplikan Kode Inti Database (`database.js`)

**`backend/src/db/database.js`: Transaksi SQL Atomik saat Checkout**
```javascript
await conn.beginTransaction();
for (const item of txData.items) {
  const [sizeRows] = await conn.query(
    'SELECT id, stock FROM product_sizes WHERE product_id = ? AND size = ? FOR UPDATE',
    [item.productId, String(item.size)]
  );
  if (!sizeRows[0] || sizeRows[0].stock < item.quantity) {
    throw new Error(`Stok '${item.name}' ukuran EU ${item.size} tidak mencukupi.`);
  }
  await conn.query('UPDATE product_sizes SET stock = stock - ? WHERE id = ?', [item.quantity, sizeRows[0].id]);
}
await conn.query('INSERT INTO transactions (...) VALUES (...)', [...]);
await conn.query('INSERT INTO transaction_items (...) VALUES (...)', [...]);
await conn.commit();
```

---

## 9. Tanya Jawab Wawancara Dosen (Khusus Bagian Database)

1. **Mengapa `products` dan `product_sizes` dipisah menjadi 2 tabel?**  
   *Karena satu model sepatu Nike (misalnya `NK-01`) memiliki beberapa ukuran (`EU 40–43`) dengan stok berbeda-beda. Pemisahan tabel menjaga normalisasi database (1NF/2NF) dan memudahkan penguncian stok per ukuran (`FOR UPDATE`) saat checkout.*

2. **Bagaimana database mencegah SQL Injection?**  
   *Seluruh query di `database.js` menggunakan parameterized binding (`?`) dari `mysql2/promise`, sehingga input pengguna diperlakukan sebagai nilai data, bukan perintah SQL.*

3. **Apa yang terjadi jika listrik mati atau error di tengah proses checkout?**  
   *Karena `createTransaction()` menggunakan transaksi SQL (`beginTransaction`, `commit`, `rollback`), jika salah satu item gagal (misalnya stok habis), seluruh perubahan dibatalkan (`rollback`) sehingga stok dan data transaksi tetap konsisten.*

4. **Bagaimana cara membuktikan Accountability di level database?**  
   *Tabel `transactions` memiliki kolom `cashier_id` yang berelasi (*Foreign Key*) ke `users.id` serta `cashier_name`, sehingga setiap nomor nota `NOTA-XXX` dapat ditelusuri ke akun kasir yang memprosesnya.*
