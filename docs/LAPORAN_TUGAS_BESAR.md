# LAPORAN TUGAS BESAR
## Penjelasan Konsep A5 pada Setiap Proses Aplikasi Web Kasir Sepatu Nike

---

## Pendahuluan

### Gambaran Singkat Aplikasi
Aplikasi Web Kasir Sepatu Nike (**KicksVault POS**) adalah aplikasi pengelolaan penjualan dan kasir sederhana yang dibangun dengan backend **Node.js (Express.js)**, frontend **Vue.js 3 (Vite + Tailwind CSS + Pinia)**, dan database relasional **MySQL / MariaDB (XAMPP)** (`db_kasir_nike` dengan 6 tabel: `users`, `products`, `product_sizes`, `transactions`, `transaction_items`, dan `audit_logs`). Aplikasi ini melayani proses login admin/kasir, tampilan katalog sepatu Nike (ukuran EU 40–43), keranjang belanja dan pembayaran, pencetakan struk nota, pembatasan hak akses halaman audit (403 Forbidden), serta pemantauan jejak audit keamanan.

Dokumen ini menjelaskan bagaimana **Konsep A5**—yaitu **Authentication**, **Authorization**, **Access Control**, **Accountability**, dan **Auditing**—diterapkan pada setiap proses di dalam aplikasi tersebut, lengkap dengan matriks penerapan dan potongan *source code* aktual dari berkas proyek.

### Definisi Singkat A5

| Konsep | Pengertian |
|---|---|
| Authentication | Proses memastikan identitas pengguna: siapa yang sedang mengakses sistem (username, password Bcrypt, dan token JWT). |
| Authorization | Menentukan apa saja yang boleh dilakukan pengguna yang identitasnya sudah terverifikasi, berdasarkan peran (*role*: `admin` / `cashier`). |
| Access Control | Penegakan aturan akses saat sistem dipakai: mengizinkan (*allow*), menolak (*deny*), membatasi (*limit*), dan menjaga integritas data. |
| Accountability | Setiap tindakan pengguna tercatat dan terikat ke pelakunya sehingga dapat ditelusuri (siapa, peran, aksi, status, waktu). |
| Auditing | Pemeriksaan catatan log dan pengujian keamanan untuk memastikan kontrol di atas berjalan semestinya dan menemukan penyimpangan. |

### Penerapan A5 pada Setiap Proses Aplikasi

| Proses | Authentication | Authorization | Access Control | Accountability | Auditing |
|---|---|---|---|---|---|
| Login | Username & password diverifikasi dengan `bcrypt.compareSync`; terbit token JWT | Role (`admin` / `cashier`) disematkan di payload JWT | Blokir 60 detik (HTTP 429) setelah 3 kali salah password | `AUTH_LOGIN_SUCCESS`, `AUTH_LOGIN_FAILED`, `AUTH_LOCKOUT_TRIGGERED` | Jumlah login gagal & lockout tercatat di tabel `audit_logs` |
| Akses Katalog Produk | Bearer Token JWT wajib dikirim pada header `Authorization` | Middleware `authenticateToken` memverifikasi token & user di MySQL | Request tanpa token / token tidak valid ditolak (HTTP 401) | `AUTH_TOKEN_MISSING`, `AUTH_TOKEN_INVALID` dicatat ke log | Terlihat di halaman Audit (`AuditView.vue`) |
| Transaksi Checkout | Token JWT wajib; identitas kasir diambil dari `req.user` | Dilindungi `authenticateToken` dan Vue Router Guard `/pos` | Stok kurang, ukuran tidak ada, bayar kurang ditolak (HTTP 400); harga dihitung ulang server & stok dikunci `FOR UPDATE` | `cashier_id`, `cashier_name`, `cashier_role` terikat di tabel `transactions` | `TRANSACTION_CHECKOUT` tercatat di `audit_logs` |
| Audit Log (Khusus Admin) | Token JWT wajib | Middleware `authorizeRoles('admin')` & Router Guard `allowedRoles: ['admin']` | Role `cashier` ditolak HTTP 403 & diarahkan ke `/403` | `AUTHZ_ACCESS_DENIED`, `AUDIT_RESET_LOG`, `AUDIT_EXPORT_CSV` | Endpoint `GET /api/audit` menampilkan statistik & jejak audit |

---

## 1. Authentication

Authentication memastikan bahwa orang yang masuk ke sistem benar-benar pemilik akun yang sah. Pada aplikasi ini autentikasi dilakukan pada endpoint `POST /api/auth/login` dengan `username` dan `password`.

### 1.1 Alur Login
1. Pengguna membuka halaman `/login` (`LoginView.vue`) dan mengisi `username` serta `password`.
2. Middleware `checkLoginLockout` memeriksa apakah `username` tersebut sedang dalam masa penguncian sementara (60 detik) akibat 3 kali gagal login.
3. Controller `authController.login` mengambil data pengguna dari tabel `users` MySQL melalui `db.findUserByUsername(username)`.
4. Password input dibandingkan dengan hash Bcrypt di database menggunakan `bcrypt.compareSync()`.
5. Jika berhasil, riwayat gagal direset (`clearLoginAttempts`), server menerbitkan **JSON Web Token (JWT)** melalui `generateToken(user)`, dan mencatat `AUTH_LOGIN_SUCCESS` ke tabel `audit_logs`.
6. Setiap request berikutnya dari Frontend membawa token pada header `Authorization: Bearer <TOKEN>`.

### 1.2 Verifikasi Password (Bcrypt Hashing)
Password tidak pernah disimpan dalam bentuk teks polos (*plaintext*). Akun pengguna diinisialisasi menggunakan hash **Bcrypt** dengan *salt* (`bcrypt.hashSync`), dan saat login diverifikasi menggunakan `bcrypt.compareSync`.

**`backend/src/controllers/auth.controller.js`: `login()`**
```javascript
const user = await db.findUserByUsername(username);
const isPasswordValid = user && bcrypt.compareSync(password, user.password);

if (!user || !isPasswordValid) {
  const attemptStatus = await recordFailedAttempt(username);
  if (attemptStatus.locked) {
    return res.status(429).json({
      success: false,
      locked: true,
      remainingSeconds: attemptStatus.remainingSeconds,
      message: `Keamanan Terpicu (A5 Authentication): Terlalu banyak percobaan gagal. Silakan tunggu ${attemptStatus.remainingSeconds} detik.`
    });
  }
  return res.status(401).json({
    success: false,
    message: `Username atau password salah! Sisa percobaan: ${attemptStatus.attemptsLeft} kali.`
  });
}
```

![Gambar 1. Tabel users di phpMyAdmin XAMPP (db_kasir_nike) berisi Hash Bcrypt](file:///C:/Users/ASUS/.gemini/antigravity/brain/5fb606ae-d073-4237-b614-885a7a03aab8/scratch/ss_phpmyadmin.png)

### 1.3 Perlindungan Brute Force (Blokir 60 Detik Setelah 3 Kali Gagal)
Setiap kegagalan login dicatat oleh `recordFailedAttempt()` pada `rateLimiter.middleware.js`. Pada kegagalan ketiga (`MAX_LOGIN_ATTEMPTS = 3`), akun dikunci sementara selama 60 detik (`LOCKOUT_DURATION_MS`) dan middleware `checkLoginLockout` mengembalikan status HTTP `429`.

**`backend/src/middlewares/rateLimiter.middleware.js`: `checkLoginLockout()`**
```javascript
export function checkLoginLockout(req, res, next) {
  const userKey = normalizeKey(req.body?.username);
  const record = loginAttempts.get(userKey);
  const now = Date.now();

  if (record && record.lockedUntil > now) {
    const remainingSeconds = Math.ceil((record.lockedUntil - now) / 1000);
    return res.status(429).json({
      success: false,
      locked: true,
      remainingSeconds,
      message: `Keamanan Terpicu (A5 Authentication): Terlalu banyak percobaan gagal. Silakan tunggu ${remainingSeconds} detik.`
    });
  }
  if (record && record.lockedUntil > 0 && record.lockedUntil <= now) {
    loginAttempts.delete(userKey);
  }
  next();
}
```

![Gambar 2. Halaman Login saat Proteksi Lockout 60 Detik Terpicu](file:///C:/Users/ASUS/.gemini/antigravity/brain/5fb606ae-d073-4237-b614-885a7a03aab8/.user_uploaded/media_1797077805472_624b3f36.png)

### 1.4 Token Sesi (JSON Web Token)
Setelah login berhasil, server menandatangani token JWT menggunakan `JWT_SECRET` dan masa berlaku `JWT_EXPIRES_IN`.

**`backend/src/middlewares/auth.middleware.js`: `generateToken()`**
```javascript
export function generateToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}
```

### 1.5 Validasi Input pada Proses Login
Sebelum masuk ke controller, request login divalidasi menggunakan skema **Joi** (`validateSchema`) agar field `username` dan `password` memenuhi tipe dan format yang diharapkan, serta seluruh query MySQL menggunakan *parameterized binding* (`?`) untuk mencegah SQL Injection.

---

## 2. Authorization

Authorization menentukan fitur apa saja yang boleh diakses oleh setiap peran setelah pengguna terautentikasi. Aplikasi membedakan dua peran pengguna pada tabel `users`: `admin` dan `cashier`.

### 2.1 Matriks Hak Akses

| Fitur | Admin | Kasir (`cashier`) |
|---|---|---|
| Login & Logout | Ya | Ya |
| Melihat Katalog Produk (`GET /api/products`) | Ya | Ya |
| Membuat Transaksi Checkout (`POST /api/transactions`) | Ya | Ya |
| Melihat Riwayat Transaksi (`GET /api/transactions`) | Ya | Ya |
| Melihat Halaman & API Audit (`GET /api/audit`) | Ya | Ditolak (403 Forbidden) |
| Reset & Export Audit Log (`POST /api/audit/reset`, `GET /api/audit/export`) | Ya | Ditolak (403 Forbidden) |

### 2.2 Penegakan di Backend
Hak akses ditegakkan di server oleh middleware `authenticateToken` dan `authorizeRoles` pada `auth.middleware.js`. Pada `audit.routes.js`, seluruh endpoint audit dilindungi oleh `authorizeRoles('admin')`. Jika peran pengguna tidak termasuk dalam `allowedRoles`, server membalas **HTTP 403** dan mencatat `AUTHZ_ACCESS_DENIED` ke tabel `audit_logs`.

**`backend/src/routes/audit.routes.js`: Pembatasan Role Admin**
```javascript
router.get('/', authenticateToken, authorizeRoles('admin'), validateAuditQuery, auditController.getAuditLogs);
router.post('/reset', authenticateToken, authorizeRoles('admin'), auditController.resetLogs);
router.get('/export', authenticateToken, authorizeRoles('admin'), auditController.exportCSV);
```

**`backend/src/middlewares/auth.middleware.js`: `authorizeRoles()`**
```javascript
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
```

### 2.3 Penegakan di Frontend
Frontend menyembunyikan tab *Audit Keamanan (A5)* di `Navbar.vue` untuk non-admin (`v-if="authStore.isAdmin"`), menjaga rute `/audit` dengan `meta: { requiresAuth: true, allowedRoles: ['admin'] }` di `router/index.js`, serta memisahkan penanganan `401` (`/login`) dan `403` (`/403` pada `ForbiddenView.vue`) di `api/index.js`.

**`frontend/src/router/index.js`: `router.beforeEach()`**
```javascript
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login');
  } else if (to.meta.guestOnly && authStore.isAuthenticated) {
    next('/pos');
  } else if (to.meta.allowedRoles && !to.meta.allowedRoles.includes(authStore.user?.role)) {
    next('/403');
  } else {
    next();
  }
});
```

![Gambar 3. Layar Kasir POS (Katalog Sepatu Nike & Keranjang Kasir)](file:///C:/Users/ASUS/.gemini/antigravity/brain/5fb606ae-d073-4237-b614-885a7a03aab8/.user_uploaded/media_1797077706437_075d6d05.jpg)

![Gambar 4. Halaman Error 403 Forbidden saat Kasir Mengakses Halaman Audit](file:///C:/Users/ASUS/.gemini/antigravity/brain/5fb606ae-d073-4237-b614-885a7a03aab8/scratch/ss_403.png)

---

## 3. Access Control

Access Control adalah penegakan aturan akses dan integritas data saat sistem digunakan: mengizinkan (*allow*), menolak (*deny*), membatasi (*limit*), serta memvalidasi keabsahan transaksi di database MySQL.

### 3.1 Allowing Access (Mengizinkan)
Request diizinkan apabila menyertakan header `Authorization: Bearer <TOKEN>` yang valid, belum kedaluwarsa, pemiliknya masih terdaftar di tabel `users` MySQL, dan perannya sesuai dengan endpoint yang diminta.

### 3.2 Denying Access (Menolak)
Sistem menolak akses dalam kondisi berikut:

| Kondisi | HTTP Status | Keterangan / Aksi Log |
|---|---|---|
| Request tanpa header Bearer Token | 401 | `AUTH_TOKEN_MISSING` |
| Token palsu, rusak, atau kedaluwarsa | 401 | `AUTH_TOKEN_INVALID` |
| Role `cashier` mengakses endpoint Audit Admin | 403 | `AUTHZ_ACCESS_DENIED` (diarahkan ke `/403`) |
| Produk/ukuran tidak ada, stok kurang, atau bayar kurang | 400 | Ditolak oleh `verifyTransactionIntegrity` |
| Percobaan login salah mencapai 3 kali | 429 | Akun dikunci sementara 60 detik |

### 3.3 Limiting Access & Anti Price Tampering
1. **Pembatasan percobaan login:** maksimal 3 kali gagal per username, diikuti lockout 60 detik.
2. **Pembatasan stok per ukuran (EU 40–43) & transaksi SQL atomik:** `verifyTransactionIntegrity` mengakumulasikan jumlah beli per kombinasi `productId:size`, dan `createTransaction()` mengunci baris stok di MySQL menggunakan `SELECT ... FOR UPDATE` dalam `beginTransaction()`.
3. **Penghitungan ulang harga di server (Anti Price Tampering):** subtotal dan total tagihan selalu dihitung ulang menggunakan harga resmi dari tabel `products` MySQL, bukan nilai yang dikirim dari klien.

**`backend/src/validations/transaction.validation.js`: `verifyTransactionIntegrity()`**
```javascript
const stockKey = `${product.id}:${sizeObj.size}`;
const accumulatedQty = (requestedQtyMap.get(stockKey) || 0) + item.quantity;
if (sizeObj.stock < accumulatedQty) {
  return res.status(400).json({
    success: false,
    message: `Stok '${product.name}' ukuran EU ${item.size} tidak mencukupi (tersisa ${sizeObj.stock}).`
  });
}
requestedQtyMap.set(stockKey, accumulatedQty);

const subtotal = product.price * item.quantity;
authoritativeTotal += subtotal;
```

---

## 4. Accountability

Accountability memastikan setiap tindakan penting dapat ditelusuri ke pelaku yang bertanggung jawab (*non-repudiation*).

### 4.1 Struktur Log di MySQL
Seluruh peristiwa keamanan dicatat melalui `db.addAuditLog()` ke tabel `audit_logs` pada database `db_kasir_nike` dengan atribut: `id`, `timestamp`, `actor`, `role`, `category_5a`, `action`, `status`, `severity`, dan `description`.

**`backend/db_kasir_nike_a5.sql`: Skema Tabel `audit_logs`**
```sql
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
```

### 4.2 Pengikatan Identitas Kasir pada Transaksi
Saat kasir memproses pembayaran (`POST /api/transactions`), `transactionController.createTransaction` mengambil identitas kasir langsung dari `req.user` (hasil verifikasi JWT) dan menyimpannya ke tabel `transactions` beserta `transaction_items` secara atomik.

**`backend/src/controllers/transaction.controller.js`: `createTransaction()`**
```javascript
const tx = await db.createTransaction({
  cashierId: req.user.id,
  cashierName: req.user.name,
  cashierRole: req.user.role,
  customerName,
  items,
  total,
  amountPaid,
  change,
  paymentMethod
});
```

![Gambar 5. Struk Nota Transaksi yang Mengikat Identitas Kasir (Accountability)](file:///C:/Users/ASUS/.gemini/antigravity/brain/5fb606ae-d073-4237-b614-885a7a03aab8/.user_uploaded/media_1797078118322_97053781.jpg)

### 4.3 Peristiwa yang Dicatat

| Kode Aksi | Kategori A5 | Dicatat Ketika |
|---|---|---|
| `AUTH_LOGIN_SUCCESS` | Authentication | Pengguna berhasil login dan mendapat token JWT |
| `AUTH_LOGIN_FAILED` | Authentication | Percobaan login gagal (username/password salah) |
| `AUTH_LOCKOUT_TRIGGERED` | Authentication | Percobaan login gagal ke-3 memicu lockout 60 detik |
| `AUTH_TOKEN_MISSING` / `INVALID` | Authentication | Request ke endpoint terproteksi tanpa token atau token tidak sah |
| `AUTHZ_ACCESS_DENIED` | Authorization | Pengguna non-admin mencoba mengakses endpoint khusus Admin (403) |
| `TRANSACTION_CHECKOUT` | Accounting | Kasir menyelesaikan transaksi pembayaran nota |
| `AUDIT_RESET_LOG` / `AUDIT_EXPORT_CSV` | Auditing | Admin mereset atau mengekspor rekaman Audit Trail |

---

## 5. Auditing

Auditing memastikan kontrol keamanan A5 bekerja sebagaimana mestinya melalui pemantauan log dan pengujian keamanan.

### 5.1 Halaman Audit dan Log Aktivitas
Aplikasi menyediakan halaman `/audit` (`frontend/src/views/AuditView.vue`) khusus Admin yang mengambil data dari endpoint `GET /api/audit` (`audit.controller.js`) untuk menampilkan statistik KPI dan riwayat aktivitas keamanan dari MySQL secara kronologis.

![Gambar 6. Halaman Pusat Audit Keamanan & Log Aktivitas (A5)](file:///C:/Users/ASUS/.gemini/antigravity/brain/5fb606ae-d073-4237-b614-885a7a03aab8/.user_uploaded/media_1797077738477_dfb8b458.png)

![Gambar 7. Rekaman Jejak Audit Percobaan Login Gagal & Lockout](file:///C:/Users/ASUS/.gemini/antigravity/brain/5fb606ae-d073-4237-b614-885a7a03aab8/.user_uploaded/media_1797077758298_299dea5b.jpg)

### 5.2 Skenario Pengujian Keamanan

| No | Skenario | Cara Uji | Hasil yang Diharapkan |
|---|---|---|---|
| 1 | Login kredensial salah | `POST /api/auth/login` dengan password salah | Ditolak `401`; dicatat `AUTH_LOGIN_FAILED` |
| 2 | Brute force login | 3 kali login gagal berturut-turut | Percobaan ke-3 memicu lockout 60 detik (`429`) |
| 3 | Akses API tanpa token | `GET /api/products` tanpa header `Authorization` | Ditolak `401`; dicatat `AUTH_TOKEN_MISSING` |
| 4 | Token JWT palsu | `GET /api/products` dengan `Authorization: Bearer abc` | Ditolak `401`; dicatat `AUTH_TOKEN_INVALID` |
| 5 | Eskalasi hak akses (403) | Login sebagai `kasir`, lalu akses `/audit` atau `GET /api/audit` | Ditolak `403` (`AUTHZ_ACCESS_DENIED`); tampil `/403` |
| 6 | Pembelian melebihi stok | `POST /api/transactions` dengan jumlah melebihi stok ukuran | Ditolak `400`; stok di MySQL tidak berubah |
| 7 | Uang bayar kurang | `POST /api/transactions` dengan `amountPaid < total` | Ditolak `400`; transaksi gagal |

### 5.3 Temuan Peninjauan Kode dan Perbaikannya

| No | Potensi Celah | Perbaikan yang Diterapkan | Berkas |
|---|---|---|---|
| 1 | Harga barang dipercaya dari input klien | Harga dan total selalu dihitung ulang dari tabel `products` MySQL | `transaction.validation.js` |
| 2 | Item duplikat di keranjang berpotensi melewati cek stok | Akumulasi kuantitas per `productId:size` + transaksi SQL `FOR UPDATE` | `transaction.validation.js`, `database.js` |
| 3 | Endpoint audit belum membatasi role non-admin | Dipasang `authorizeRoles('admin')` (403) + halaman `/403` & guard frontend | `audit.routes.js`, `router/index.js`, `api/index.js` |
| 4 | Penyimpanan sebelumnya masih memakai file JSON lokal | Dimigrasi ke MySQL (`db_kasir_nike`) menggunakan `mysql2/promise` | `database.js`, `db_kasir_nike_a5.sql` |

### 5.4 Keterbatasan
1. Catatan percobaan login gagal (`loginAttempts`) untuk lockout masih disimpan di memori proses Node.js, sehingga akan tereset apabila server di-restart.
2. Token sesi JWT disimpan di `localStorage` browser, sehingga perlu perlindungan ekstra terhadap serangan XSS apabila aplikasi dikembangkan lebih lanjut.
3. Pada lingkungan pengembangan lokal, aplikasi masih berjalan di atas HTTP (belum dikonfigurasi HTTPS/TLS).

---

## Penutup

Kelima pilar **Konsep A5 Keamanan Informasi** (*Authentication*, *Authorization*, *Access Control*, *Accountability*, dan *Auditing*) telah diterapkan pada seluruh proses aplikasi Web Kasir Sepatu Nike (**KicksVault POS**) yang terhubung ke database **MySQL (`db_kasir_nike`)**: identitas pengguna diverifikasi menggunakan Bcrypt dan JWT beserta proteksi brute force; hak akses ditegakkan di backend (`authenticateToken`, `authorizeRoles`) maupun frontend (`router.beforeEach`, halaman `/403`); integritas stok dan harga dijaga di server secara atomik; setiap transaksi terikat pada identitas kasir; serta seluruh aktivitas keamanan terekam dalam tabel `audit_logs` untuk keperluan audit.
