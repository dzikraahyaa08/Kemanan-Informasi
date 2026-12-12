# DOKUMEN SISTEM LENGKAP & KEAMANAN INFORMASI (SECURITY SPECIFICATION)
**Aplikasi: Sistem Kasir Penjualan Sepatu Nike (KicksVault POS)**  
**Platform: Node.js (Express) & Vue.js 3**

---

## 1. DESKRIPSI SISTEM
Aplikasi Kasir Sepatu Nike adalah sistem Point of Sale (POS) berbasis web yang dirancang untuk melayani transaksi retail sepatu original secara efisien, cepat, dan aman. Sistem menggunakan arsitektur *Client-Server* terpisah (Frontend SPA dengan Vue 3 dan Backend RESTful API dengan Express.js).

---

## 2. ARSITEKTUR TEKNOLOGI & KEAMANAN

```
+-----------------------------------------------------------+
|                      CLIENT BROWSER                       |
|  - Vue.js 3 + Vite + Tailwind CSS                         |
|  - Pinia State Management (Simpan Token di Memory/Storage)|
|  - Vue Router (Navigation Guards untuk Proteksi Rute)     |
+-----------------------------------------------------------+
                             │
                             │ HTTPS / HTTP REST API
                             │ Header: Authorization Bearer <JWT>
                             ▼
+-----------------------------------------------------------+
|                   NODE.JS EXPRESS SERVER                  |
|  - CORS Policy Restriction                                |
|  - Express JSON Body Parser                               |
|  - Security Middleware:                                   |
|      * authenticateToken (JWT Verifier)                   |
|      * Input Validator (Sanitasi Angka & Tipe Data)       |
|      * Audit Trail Logger (Catat Semua Event ke Log)      |
+-----------------------------------------------------------+
                             │
                             │ Baca / Tulis File Sinkron
                             ▼
+-----------------------------------------------------------+
|                      DATA PERSISTENCE                     |
|  - store.json (Data Pengguna, Produk Nike, & Transaksi)   |
|  - audit_log.json (Jejak Rekam Keamanan / Audit Trail)    |
|  - Password tersimpan dalam Hash Bcrypt (Bukan Plaintext) |
+-----------------------------------------------------------+
```

---

## 3. MEKANISME KEAMANAN SISTEM (SECURITY FEATURES)

### A. Proteksi Kredensial dengan Bcrypt Hashing
* **Ancaman**: Kebocoran database (*data breach*) yang mengekspos kata sandi pengguna jika disimpan sebagai teks biasa.
* **Mitigasi**: Menggunakan algoritma **Bcrypt** dengan faktor salt 10 putaran (`bcrypt.genSaltSync(10)`). Sandi yang disimpan di database berbentuk string *hash* unik yang tidak dapat di-dekripsi balik (*one-way cryptographic hash*).

### B. Otentikasi Tanpa Sesi Server (Stateless JWT Authentication)
* **Ancaman**: Pemalsuan identitas (*Session Hijacking* / *Spoofing*).
* **Mitigasi**: Server menerbitkan token JWT yang ditandatangani menggunakan kunci rahasia (*secret key*) pada backend. Jika pihak ketiga memodifikasi isi payload token, verifikasi tanda tangan digital (`jwt.verify`) akan gagal seketika.

### C. Proteksi Rute Klien & Server
* **Frontend**: Rute `/pos` dilindungi oleh *Navigation Guard* Vue Router. Pengguna yang belum memiliki token otomatis dilempar ke `/login`.
* **Backend**: Setiap endpoint data produk dan transaksi diwajibkan melewati middleware `authenticateToken`. Upaya akses tanpa token akan langsung menghasilkan status HTTP `401 Unauthorized`.

### D. Pencegahan Nilai Negatif & Stok Minus (Integritas Transaksi)
* **Ancaman**: Kasir menginput nominal bayar negatif atau membeli barang melebihi stok yang ada.
* **Mitigasi**: 
  - Validasi ketat pada backend: Uang bayar wajib $\ge$ Total tagihan.
  - Pengecekan stok fisik sebelum transaksi disimpan: Jika stok kurang, transaksi dibatalkan dengan pesan error.

### E. Jejak Audit Keamanan (*Security Audit Trail*)
* **Ancaman**: Ketidakmampuan melacak pelaku jika terjadi manipulasi data (*Repudiation*).
* **Mitigasi**: Seluruh aksi penting (Login berhasil/gagal, Checkout transaksi) dicatat otomatis ke berkas `audit_log.json` memuat ID log, tanggal/waktu tepat, jenis aksi, identitas aktor, dan status.

---

## 4. SPESIFIKASI ENDPOINT API (REST API)

### 1. Autentikasi Pengguna
* **Endpoint**: `POST /api/auth/login`
* **Deskripsi**: Memverifikasi kredensial kasir dan menerbitkan token JWT.
* **Request Body**:
  ```json
  {
    "username": "kasir",
    "password": "kasir123"
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Login berhasil! Selamat bertugas.",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "usr_kasir",
      "username": "kasir",
      "name": "Staff Kasir",
      "role": "cashier"
    }
  }
  ```

### 2. Mendapatkan Katalog Sepatu Nike
* **Endpoint**: `GET /api/products`
* **Keamanan**: Wajib Header `Authorization: Bearer <TOKEN>`
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "count": 4,
    "data": [
      {
        "id": "NK-01",
        "name": "Nike Air Force 1 '07 White",
        "brand": "Nike",
        "price": 1549000,
        "sizes": [
          { "size": "40", "stock": 10 },
          { "size": "41", "stock": 12 },
          { "size": "42", "stock": 15 },
          { "size": "43", "stock": 8 }
        ]
      }
    ]
  }
  ```

### 3. Memproses Transaksi Kasir
* **Endpoint**: `POST /api/transactions`
* **Keamanan**: Wajib Header `Authorization: Bearer <TOKEN>`
* **Request Body**:
  ```json
  {
    "customerName": "Pelanggan Umum",
    "paymentMethod": "Tunai",
    "amountPaid": 2000000,
    "items": [
      {
        "productId": "NK-01",
        "name": "Nike Air Force 1 '07 White",
        "size": "42",
        "price": 1549000,
        "quantity": 1,
        "subtotal": 1549000
      }
    ]
  }
  ```
* **Response (201 Created)**:
  ```json
  {
    "success": true,
    "message": "Transaksi berhasil diselesaikan!",
    "data": {
      "id": "NOTA-001",
      "createdAt": "2026-11-24T15:20:00.000Z",
      "cashierName": "Staff Kasir",
      "total": 1549000,
      "amountPaid": 2000000,
      "change": 451000
    }
  }
  ```

### 4. Mengambil Log Audit Keamanan
* **Endpoint**: `GET /api/auth/audit`
* **Keamanan**: Wajib Header `Authorization: Bearer <TOKEN>`
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "count": 1,
    "data": [
      {
        "id": "LOG-1732454400-123",
        "timestamp": "2026-11-24T15:20:00.000Z",
        "action": "TRANSACTION_CHECKOUT",
        "actor": "Staff Kasir",
        "status": "SUCCESS",
        "details": {
          "invoiceId": "NOTA-001",
          "total": 1549000
        }
      }
    ]
  }
  ```

---

## 5. STRUKTUR DATABASE (JSON SCHEMA)

Database tersimpan secara persisten pada berkas `backend/data/store.json`:
* `users`: Kumpulan akun terdaftar (id, username, password ter-hash, nama, role).
* `products`: Katalog sepatu Nike, harga, dan persediaan ukuran (sizes 40, 41, 42, 43).
* `transactions`: Rekapitulasi nota transaksi kasir (nomor nota, tanggal, kasir, item, uang diterima, kembalian).
* `storeSettings`: Identitas toko sepatu (nama toko, alamat, telepon).
