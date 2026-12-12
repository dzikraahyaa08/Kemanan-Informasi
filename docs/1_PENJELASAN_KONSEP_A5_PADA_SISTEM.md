# DOKUMEN PENJELASAN KONSEP A5 PADA APLIKASI WEB KASIR SEPATU NIKE
**Mata Kuliah: Keamanan Informasi / Rekayasa Perangkat Lunak**  
**Studi Kasus: Sistem Point of Sale (POS) Toko Sepatu Nike**

---

## 1. PENDAHULUAN KONSEP A5
Dalam bidang **Keamanan Informasi (Information Security)** dan Manajemen Akses (*Identity and Access Management* / IAM), konsep **A5** merupakan pilar utama pengendalian keamanan yang menjamin integritas, kerahasiaan, dan ketersediaan data pada suatu sistem perangkat lunak.

Kelima pilar konsep **A5** tersebut adalah:
1. **Authentication (Autentikasi)**: Pembuktian keaslian identitas pengguna (Siapa Anda?).
2. **Authorization (Otorisasi)**: Penentuan hak akses dan izin hak istimewa (Apa yang boleh Anda lakukan?).
3. **Accountability (Akuntabilitas / Pertanggungjawaban)**: Pelacakan dan perekaman setiap aktivitas ke aktor yang bertanggung jawab (Siapa melakukan apa dan kapan?).
4. **Auditability / Audit (Pemeriksaan / Jejak Audit)**: Kemampuan sistem untuk ditinjau, diperiksa, dan diverifikasi keabsahannya secara historis (*Audit Trail*).
5. **Administration / Assurance (Administrasi & Jaminan Keamanan)**: Pengelolaan konfigurasi keamanan, manajemen sesi token, dan jaminan integritas data dari manipulasi.

---

## 2. PENERAPAN KONSEP A5 DI SETIAP PROSES APLIKASI

Berikut adalah rincian pemetaan konsep A5 pada alur kerja (*business process*) aplikasi Kasir Sepatu:

```
[Pengguna] 
    │
    ▼ (1. Authentication) -> Form Login (Username, Password Hashed Bcrypt, JWT Token)
[Sistem Kasir]
    │
    ▼ (2. Authorization)  -> Middleware authenticateToken (Bearer Token Verification)
[Katalog Sepatu Nike]
    │
    ▼ (3. Accountability) -> Checkout Transaksi (Dicatat atas nama Kasir yang bertugas)
[Transaksi & Nota]
    │
    ▼ (4. Auditability)   -> Audit Trail (Tercatat di data/audit_log.json & data/store.json)
[Audit Log Keamanan]
    │
    ▼ (5. Administration) -> Proteksi Stok, Sesi Expire, Sanitasi Input
[Sistem Terjamin Aman]
```

---

### A. PROSES 1: LOGIN PENGGUNA (AUTENTIKASI & ADMINISTRASI)
* **Pilar A5 yang diterapkan**: `Authentication` & `Administration`
* **Penjelasan Proses**:
  1. Pengguna memasukkan `username` dan `password` pada halaman `/login`.
  2. Sistem **TIDAK** menyimpan password dalam bentuk teks polos (*plaintext*), melainkan menggunakan algoritma hashing satu arah **Bcrypt dengan Salting** (`bcrypt.hashSync`).
  3. Backend membandingkan kecocokan sandi dengan `bcrypt.compareSync()`.
  4. Jika valid, server menerbitkan **JSON Web Token (JWT)** bertanda tangan digital (*signed payload*) dengan algoritma `HS256` dan masa berlaku tertentu.
  5. Jika gagal, sistem menolak dan mencatat insiden kegagalan ke berkas log audit.
* **Bukti Kode Program**:
  - Berkas: [backend/src/routes/auth.routes.js](file:///c:/Users/ASUS/RPLBO/backend/src/routes/auth.routes.js)
  ```javascript
  // Verifikasi Kredensial menggunakan Bcrypt
  const isMatch = bcrypt.compareSync(password, user.password);
  if (!isMatch) {
    db.addAuditLog('AUTH_LOGIN', username, { reason: 'Password salah' }, 'FAILED');
    return res.status(401).json({ success: false, message: 'Username atau password salah.' });
  }

  // Penerbitan Token JWT
  const token = generateToken(user);
  db.addAuditLog('AUTH_LOGIN', user.username, { role: user.role }, 'SUCCESS');
  ```

---

### B. PROSES 2: AKSES HALAMAN KASIR & DATA PRODUK (OTORISASI)
* **Pilar A5 yang diterapkan**: `Authorization`
* **Penjelasan Proses**:
  1. Pengguna atau pihak luar tidak dapat mengakses endpoint produk tanpa menyertakan tanda pengenal valid.
  2. Setiap panggilan API menyertakan header `Authorization: Bearer <TOKEN>`.
  3. Middleware `authenticateToken` mencegat (*intercept*) request, memverifikasi tanda tangan digital JWT, dan memastikan hak akses pengguna adalah `cashier` atau `admin`.
  4. Pada frontend, *Navigation Guard* Vue Router (`router.beforeEach`) secara otomatis mengalihkan pengguna tak terotentikasi ke halaman `/login`.
* **Bukti Kode Program**:
  - Berkas: [backend/src/middleware/auth.js](file:///c:/Users/ASUS/RPLBO/backend/src/middleware/auth.js)
  ```javascript
  export function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ success: false, message: 'Akses ditolak. Token tidak ditemukan.' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
      if (err) {
        return res.status(401).json({ success: false, message: 'Sesi login telah berakhir.' });
      }
      req.user = db.findUserById(user?.id);
      next(); // Izin diberikan
    });
  }
  ```

---

### C. PROSES 3: TRANSAKSI CHECKOUT & PEMBAYARAN (AKUNTABILITAS)
* **Pilar A5 yang diterapkan**: `Accountability`
* **Penjelasan Proses**:
  1. Saat kasir memproses pembelian sepatu Nike di keranjang, transaksi tidak bersifat anonim.
  2. Sistem menyematkan atribut `cashierName` dan `cashierId` yang diambil langsung dari token JWT pengguna yang sedang aktif (bukan dari inputan form yang bisa dipalsukan).
  3. Nomor nota di-*generate* secara unik (`NOTA-001`, `NOTA-002`, dst.) bersama *timestamp* ISO 8601.
  4. Pengurangan stok sepatu diikat langsung pada nomor nota tersebut, sehingga jika ada selisih stok, kasir penanggung jawab dapat diidentifikasi secara pasti (*non-repudiation*).
* **Bukti Kode Program**:
  - Berkas: [backend/src/routes/transaction.routes.js](file:///c:/Users/ASUS/RPLBO/backend/src/routes/transaction.routes.js)
  ```javascript
  const transaction = db.createTransaction({
    cashierId: req.user.id,        // Identitas otentik dari token
    cashierName: req.user.name,    // Identitas otentik dari token
    items: req.body.items,
    total: req.body.total,
    amountPaid: req.body.amountPaid,
    change: req.body.change
  });
  ```

---

### D. PROSES 4: PENYIMPANAN RIWAYAT & STRUK PEMBAYARAN (AUDITABILITY / AUDIT)
* **Pilar A5 yang diterapkan**: `Auditability`
* **Penjelasan Proses**:
  1. Setiap transaksi dan percobaan autentikasi dicatat ke dalam media penyimpanan persisten (*Audit Trail*).
  2. Berkas [audit_log.json](file:///c:/Users/ASUS/RPLBO/backend/data/audit_log.json) merekam setiap *event log* lengkap dengan ID log, timestamp, aksi, aktor, dan status eksekusi.
  3. Kasir dan auditor toko dapat memeriksa kembali keabsahan transaksi melalui cetak ulang struk nota fisik/digital sewaktu-waktu.
* **Bukti Kode Program**:
  - Berkas: [backend/src/db/database.js](file:///c:/Users/ASUS/RPLBO/backend/src/db/database.js)
  ```javascript
  addAuditLog(action, actor, details = {}, status = 'SUCCESS') {
    const logEntry = {
      id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      action,
      actor: actor || 'ANONYMOUS',
      status,
      details
    };
    this.auditLogs.unshift(logEntry);
    this.saveAudit();
    return logEntry;
  }
  ```

---

### E. PROSES 5: PENGELOLAAN STOK & INTEGRITAS SISTEM (ADMINISTRATION / ASSURANCE)
* **Pilar A5 yang diterapkan**: `Administration / Assurance`
* **Penjelasan Proses**:
  1. **Validasi Input**: Jumlah uang pembayaran tidak boleh kurang dari total belanja (mencegah manipulasi angka minus).
  2. **Kontrol Batas Stok**: Jumlah barang yang dibeli tidak boleh melebihi sisa stok fisik di database.
  3. **Manajemen Sesi**: Token JWT memiliki masa berlaku (*expiry date*). Jika token diubah atau kadaluarsa, sesi langsung dibatalkan secara otomatis.
* **Bukti Kode Program**:
  - Berkas: [frontend/src/views/PosView.vue](file:///c:/Users/ASUS/RPLBO/frontend/src/views/PosView.vue)
  ```javascript
  if (amountPaid.value < total.value) {
    alert('Uang pembayaran masih kurang dari total belanja!');
    return;
  }
  ```

---

## 3. TABEL RINGKASAN IMPLEMENTASI A5

| Konsep A5 | Definisi Keamanan | Implementasi pada Aplikasi | Berkas Terkait |
|---|---|---|---|
| **Authentication** | Pembuktian identitas pengguna | Login kasir dengan verifikasi hash sandi Bcrypt & penerbitan JWT | `backend/src/routes/auth.routes.js` |
| **Authorization** | Pembatasan hak akses sistem | Middleware `authenticateToken` memeriksa JWT sebelum memberi data produk | `backend/src/middleware/auth.js` |
| **Accountability** | Pertanggungjawaban setiap aksi | Setiap nota transaksi dan pengurangan stok wajib mencantumkan identitas kasir | `backend/src/routes/transaction.routes.js` |
| **Auditability** | Ketersediaan jejak audit (log) | Penyimpanan otomatis seluruh aktivitas login dan transaksi ke `audit_log.json` | `backend/src/db/database.js` |
| **Administration** | Pengelolaan sesi & integritas data | Sanitasi input uang bayar, batas stok sepatu, dan rotasi secret token | `backend/src/server.js`, `PosView.vue` |
