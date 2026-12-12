# LAPORAN TUGAS BESAR
## IMPLEMENTASI KONSEP A5 KEAMANAN INFORMASI PADA APLIKASI WEB KASIR SEPATU NIKE (KICKSVAULT POS)

**Mata Kuliah:** Keamanan Informasi / Rekayasa Perangkat Lunak  
**Nama Kelompok:** Kelompok POS Keamanan Informasi  
**Kelas / Semester:** TI-2024 / Semester 5  
**Tanggal:** 24 November 2026  

### Anggota Kelompok
| No | Nama Lengkap Mahasiswa | NIM / NPM | Peran Utama (*Role*) | Kontribusi |
|:--:|:-----------------------|:---------:|:---------------------|:----------:|
| 1  | [Nama Ketua Kelompok]   | [NIM 1]   | Project Lead & Security Backend | 25% |
| 2  | [Nama Anggota 2]       | [NIM 2]   | Frontend Developer (Vue.js) | 25% |
| 3  | [Nama Anggota 3]       | [NIM 3]   | Database & API Integration | 25% |
| 4  | [Nama Anggota 4]       | [NIM 4]   | Security Testing & Dokumentasi | 25% |

---

## BAB 1. PENDAHULUAN

### 1.1 Latar Belakang
Sistem *Point of Sale* (POS) atau kasir merupakan komponen vital dalam operasional ritel, termasuk pada penjualan produk bernilai tinggi seperti sepatu bermerek **Nike**. Pada sistem kasir konvensional atau aplikasi web yang dibangun tanpa memperhatikan aspek keamanan informasi, terdapat berbagai risiko seperti penyalahgunaan akun, manipulasi transaksi pembayaran, akses endpoint tanpa izin, serta sulitnya melacak siapa yang bertanggung jawab apabila terjadi selisih stok atau uang kas.

Untuk mengatasi permasalahan tersebut, dirancang dan dibangun aplikasi **Web Kasir Sepatu Nike (KicksVault POS)** berbasis **Vue.js 3** (Frontend) dan **Node.js Express** (Backend) yang menerapkan **Konsep A5 Keamanan Informasi**: *Authentication*, *Authorization*, *Accountability*, *Auditability*, dan *Administration*.

### 1.2 Rumusan Masalah
1. Bagaimana memastikan hanya pengguna yang sah (kasir/admin terverifikasi) yang dapat masuk ke sistem kasir?
2. Bagaimana membatasi akses halaman dan endpoint API agar tidak dapat diakses secara bebas tanpa token yang valid?
3. Bagaimana mengikat setiap transaksi penjualan dan pengurangan stok ke identitas kasir yang bertugas (*non-repudiation*)?
4. Bagaimana menyediakan jejak audit (*audit trail*) untuk mencatat seluruh aktivitas login dan transaksi?
5. Bagaimana menjaga integritas data stok, input pembayaran, dan manajemen sesi token agar aman dari manipulasi?

### 1.3 Tujuan
1. Membangun aplikasi web kasir penjualan sepatu Nike yang sederhana, responsif, dan praktis digunakan.
2. Mengimplementasikan kelima pilar **Konsep A5 Keamanan Informasi** secara nyata pada sisi Frontend maupun Backend.
3. Menghasilkan dokumentasi teknis, pembagian tugas, serta bukti implementasi kode yang siap diuji dan diaudit.

---

## BAB 2. LANDASAN TEORI

### 2.1 Konsep A5 Keamanan Informasi
Dalam pengendalian akses dan manajemen keamanan sistem informasi, **Konsep A5** terdiri atas lima pilar utama:
1. **Authentication (Autentikasi):** Proses pembuktian keaslian identitas pengguna sebelum diberikan akses ke sistem.
2. **Authorization (Otorisasi):** Proses penentuan dan pembatasan hak akses pengguna terhadap sumber daya atau fitur tertentu.
3. **Accountability (Akuntabilitas):** Mekanisme pertanggungjawaban yang mengikat setiap aktivitas atau transaksi ke aktor pelaku yang sah.
4. **Auditability / Auditing (Auditabilitas):** Kemampuan sistem merekam jejak aktivitas (*audit trail*) sehingga dapat diperiksa dan ditelusuri kembali.
5. **Administration / Assurance (Administrasi & Jaminan Keamanan):** Pengelolaan konfigurasi keamanan, masa berlaku sesi, validasi input, dan perlindungan integritas data.

### 2.2 Teknologi Pendukung Keamanan
- **Bcrypt (`bcryptjs`):** Fungsi *hashing* satu arah dengan *salting* untuk menyimpan kata sandi secara aman sehingga tidak tersimpan dalam bentuk *plaintext*.
- **JSON Web Token (JWT - `jsonwebtoken`):** Token bertanda tangan digital (*signed payload*) untuk autentikasi *stateless* antara Frontend dan Backend melalui header `Authorization: Bearer <TOKEN>`.
- **Joi Validation (`joi`):** Validasi skema payload request pada sisi backend untuk mencegah input tidak valid atau manipulasi data.
- **Vue Router Navigation Guards:** Penjaga rute pada sisi klien untuk mengarahkan pengguna yang belum terautentikasi kembali ke halaman login.

---

## BAB 3. PERANCANGAN DAN ARSITEKTUR SISTEM

### 3.1 Arsitektur Sistem
Aplikasi menggunakan arsitektur **Client-Server** terpisah dengan komunikasi **REST API**:

```text
+-----------------------------------------------------------+
|                      CLIENT BROWSER                       |
|  - Vue.js 3 + Vite + Tailwind CSS                         |
|  - Pinia State Management (stores/auth.js)                |
|  - Vue Router Navigation Guards (router/index.js)         |
+-----------------------------------------------------------+
                             │
                             │ HTTP REST API (/api/*)
                             │ Header: Authorization: Bearer <JWT>
                             ▼
+-----------------------------------------------------------+
|                   NODE.JS EXPRESS SERVER                  |
|  - CORS & Express JSON Parser (server.js)                 |
|  - Rate Limiter Login (rateLimiter.middleware.js)         |
|  - Auth & RBAC Middleware (auth.middleware.js)            |
|  - Joi Input Validation (validations/)                    |
|  - Global Error Handler (error.middleware.js)             |
+-----------------------------------------------------------+
                             │
                             ▼
+-----------------------------------------------------------+
|                      DATA PERSISTENCE                     |
|  - backend/data/store.json (Users, Products, Transactions)|
|  - backend/data/audit_log.json (Audit Trail Keamanan)     |
+-----------------------------------------------------------+
```

### 3.2 Struktur Direktori Utama
- **`backend/src/server.js`**: Entry point server Express (API `/api/*` dan static serving `frontend/dist`).
- **`backend/src/controllers/`**: Logika bisnis untuk autentikasi (`auth.controller.js`), produk (`product.controller.js`), transaksi (`transaction.controller.js`), dan audit (`audit.controller.js`).
- **`backend/src/middlewares/`**: Middleware JWT & RBAC (`auth.middleware.js`), pembatas percobaan login (`rateLimiter.middleware.js`), dan penanganan error (`error.middleware.js`).
- **`backend/src/validations/` & `schemas/`**: Validasi input menggunakan Joi.
- **`backend/src/db/database.js`**: Pengelolaan penyimpanan JSON (`store.json` dan `audit_log.json`).
- **`frontend/src/views/`**: Halaman Login (`LoginView.vue`), Layar Kasir (`PosView.vue`), dan Halaman Audit (`AuditView.vue`).
- **`frontend/src/router/index.js`**: Konfigurasi routing dan *Navigation Guard*.

---

## BAB 4. IMPLEMENTASI KONSEP A5 PADA SISTEM

### 4.1 Authentication (Autentikasi)
- **Backend (`backend/src/controllers/auth.controller.js`):**
  - Pengguna mengirimkan `username` dan `password` ke endpoint `POST /api/auth/login`.
  - Sistem memverifikasi kecocokan password menggunakan `bcrypt.compareSync(password, user.password)`.
  - Jika gagal sebanyak 3 kali, `recordFailedAttempt` pada `rateLimiter.middleware.js` mengunci percobaan login sementara dengan status HTTP `429` selama 60 detik.
  - Jika berhasil, sistem menerbitkan token JWT melalui `generateToken(user)` dan mencatat event `AUTH_LOGIN_SUCCESS` ke audit log.
- **Frontend (`frontend/src/views/LoginView.vue` & `frontend/src/stores/auth.js`):**
  - Menyediakan form login, menampilkan pesan error autentikasi, dan menyimpan sesi token JWT.

### 4.2 Authorization (Otorisasi)
- **Backend (`backend/src/middlewares/auth.middleware.js`):**
  - Middleware `authenticateToken` memeriksa keberadaan dan validitas header `Authorization: Bearer <TOKEN>` menggunakan `jwt.verify(token, JWT_SECRET)`.
  - Jika token tidak ada atau tidak valid/kedaluwarsa, akses ditolak dengan status HTTP `401` dan dicatat ke audit log (`AUTH_TOKEN_MISSING` / `AUTH_TOKEN_INVALID`).
- **Frontend (`frontend/src/router/index.js`):**
  - *Navigation Guard* `router.beforeEach` memeriksa status autentikasi (`authStore.isAuthenticated`). Rute `/pos` dan `/audit` memiliki `meta: { requiresAuth: true }`, sehingga pengguna tanpa sesi login otomatis diarahkan ke `/login`.

### 4.3 Accountability (Akuntabilitas)
- **Backend (`backend/src/controllers/transaction.controller.js`):**
  - Pada endpoint `POST /api/transactions`, data transaksi disimpan bersama identitas kasir (`cashierId`, `cashierName`, `cashierRole`) yang diambil langsung dari `req.user` hasil dekode token JWT, bukan dari input form manual.
  - Hal ini menjamin prinsip *non-repudiation*, sehingga setiap nota transaksi dan pengurangan stok dapat dipertanggungjawabkan ke kasir yang bertugas.

### 4.4 Auditability (Auditabilitas / Jejak Audit)
- **Backend (`backend/src/db/database.js` & `backend/data/audit_log.json`):**
  - Fungsi `db.addAuditLog(...)` merekam peristiwa penting seperti keberhasilan login, kegagalan token/autentikasi, dan aktivitas transaksi lengkap dengan timestamp, aktor, peran, kategori A5, status, dan deskripsi.
- **Frontend (`frontend/src/views/AuditView.vue`):**
  - Menyediakan tampilan antarmuka untuk memantau riwayat jejak audit sistem.

### 4.5 Administration / Assurance (Administrasi & Jaminan Keamanan)
- **Manajemen Sesi & Konfigurasi (`backend/src/config/constants.js` & `middlewares/auth.middleware.js`):** Mengatur secret key dan masa berlaku token (`JWT_EXPIRES_IN`).
- **Validasi Input & Stok (`backend/src/validations/` & `frontend/src/views/PosView.vue`):** Memvalidasi struktur data transaksi, membatasi pembelian agar tidak melebihi stok per ukuran (EU 40–43), serta memastikan nominal pembayaran tidak kurang dari total belanja.

---

## BAB 5. CARA MENJALANKAN DAN PENGUJIAN SISTEM

### 5.1 Cara Menjalankan Aplikasi
Dari direktori root proyek (`c:\Users\ASUS\Keaman Informasi`), jalankan perintah berikut di terminal:

```powershell
npm start
```

Kemudian buka browser dan akses **`http://localhost:5000`**.

Untuk mode pengembangan (*development*) dengan auto-reload:
- Terminal 1 (Backend): `npm run dev:backend`
- Terminal 2 (Frontend): `npm run dev:frontend`

**Akun Login Default:**
- **Username:** `kasir`
- **Password:** `kasir123`

### 5.2 Skenario Pengujian Keamanan
1. **Uji Autentikasi & Brute-Force Protection:** Memasukkan password salah berulang kali hingga sistem memicu penguncian sementara (`429`) dan mencatat kegagalan di log.
2. **Uji Otorisasi Rute & API:** Mengakses `/pos` tanpa login (otomatis diarahkan ke `/login`) dan mengakses `/api/products` tanpa Bearer Token (ditolak `401`).
3. **Uji Akuntabilitas & Stok:** Melakukan checkout sepatu Nike dengan memilih ukuran (EU 40–43), memverifikasi pengurangan stok, dan memastikan nama kasir tercatat pada nota serta transaksi.
4. **Uji Audit Trail:** Memeriksa `backend/data/audit_log.json` atau halaman `/audit` setelah login dan transaksi dilakukan.

---

## BAB 6. PENUTUP

### 6.1 Kesimpulan
Aplikasi Web Kasir Sepatu Nike (**KicksVault POS**) berhasil dibangun menggunakan Vue.js 3 dan Node.js Express serta telah mengimplementasikan kelima pilar **Konsep A5 Keamanan Informasi** (*Authentication*, *Authorization*, *Accountability*, *Auditability*, dan *Administration*) secara terintegrasi dari sisi antarmuka hingga penyimpanan data.

### 6.2 Saran Pengembangan
1. Migrasi penyimpanan file JSON (`store.json` dan `audit_log.json`) ke basis data relasional (seperti PostgreSQL atau MySQL) untuk skala produksi yang lebih besar.
2. Penerapan HTTPS (TLS) pada lingkungan deployment agar pertukaran token JWT dan kredensial terenkripsi di jaringan.
3. Penambahan manajemen pengguna (*user management*) dinamis melalui panel admin.
