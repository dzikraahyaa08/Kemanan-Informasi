# PANDUAN TANYA JAWAB (Q&A) WAWANCARA DOSEN
## MATERI: KONSEP A5 PADA APLIKASI WEB KASIR SEPATU NIKE
**PENTING**: Baca dan pahami dokumen ini oleh SETIAP anggota kelompok agar tidak mendapat nilai 0 saat sesi tanya jawab individu dengan dosen penguji!

---

### ❓ PERTANYAAN 1: Apa itu Konsep A5 dalam keamanan informasi dan di mana letaknya pada aplikasi kalian?
* **Jawaban**:
  > *"Konsep A5 adalah 5 pilar utama pengendalian akses dan keamanan informasi, yaitu: **Authentication**, **Authorization**, **Accountability**, **Auditability**, dan **Administration**.
  > 
  > Pada aplikasi kasir sepatu Nike kami:
  > 1. **Authentication**: Berada di proses Login kasir menggunakan verifikasi hash password Bcrypt dan penerbitan token JWT di `backend/src/routes/auth.routes.js`.
  > 2. **Authorization**: Berada di middleware `authenticateToken` pada `backend/src/middleware/auth.js` yang memvalidasi header Bearer Token sebelum kasir diizinkan melihat produk dan checkout.
  > 3. **Accountability**: Setiap transaksi checkout wajib mencatat `cashierId` dan `cashierName` ke dalam nomor nota di `backend/src/routes/transaction.routes.js`.
  > 4. **Auditability**: Seluruh aktivitas (login gagal/sukses, checkout nota) tersimpan di berkas riwayat jejak audit `backend/data/audit_log.json`.
  > 5. **Administration**: Pengaturan masa berlaku sesi JWT, pembatasan stok per ukuran (EU 40–43), dan validasi nominal pembayaran agar tidak minus di `backend/src/server.js` dan `PosView.vue`."*

---

### ❓ PERTANYAAN 2: Mengapa password tidak disimpan langsung dalam database (plaintext)? Algoritma apa yang kalian gunakan?
* **Jawaban**:
  > *"Password tidak boleh disimpan plaintext karena jika database bocor (*data breach*), sandi pengguna akan langsung terbongkar. Kami menggunakan algoritma **Bcrypt** dengan teknik Salting (`bcrypt.genSaltSync(10)`). Bcrypt adalah fungsi hash satu arah dengan proteksi *salt* acak sehingga aman dari serangan *Rainbow Table* dan serangan *brute-force*."*

---

### ❓ PERTANYAAN 3: Bagaimana cara sistem membedakan pengguna yang sah dan yang tidak sah saat mengakses API?
* **Jawaban**:
  > *"Melalui **JSON Web Token (JWT)**. Saat kasir berhasil login, server menandatangani token digital menggunakan secret key di backend. Setiap kali browser meminta data produk (`GET /api/products`) atau checkout, browser wajib mengirim token tersebut di header `Authorization: Bearer <TOKEN>`. Jika ada orang yang mencoba mengakses API tanpa token, atau tokennya diubah/palsu, fungsi `jwt.verify()` di backend akan langsung menggagalkannya dan mengirim status HTTP `401 Unauthorized`."*

---

### ❓ PERTANYAAN 4: Apa bukti implementasi Accountability (Akuntabilitas) dan Non-Repudiation pada sistem ini?
* **Jawaban**:
  > *"Buktinya adalah **setiap nota transaksi diikat ke identitas kasir yang sah**. Sistem mengambil nama kasir langsung dari klaim payload JWT pengguna yang login, bukan dari input form manual yang bisa dipalsukan. Dengan demikian, jika suatu hari ada selisih uang kas atau selisih stok fisik sepatu, kasir yang bertugas tidak dapat menyangkal (*non-repudiation*) karena nomor nota `NOTA-XXX` dan timestamp tercatat atas namanya."*

---

### ❓ PERTANYAAN 5: Di mana letak berkas log audit (Audit Trail) sistem disimpan?
* **Jawaban**:
  > *"Tersimpan di direktori `backend/data/audit_log.json`. Setiap kali terjadi peristiwa penting seperti login berhasil, login salah password, atau transaksi kasir, method `db.addAuditLog()` akan menuliskan rekaman log berisi ID log, waktu ISO, nama aksi, aktor pelaku, dan statusnya."*

---

### ❓ PERTANYAAN 6: Jika dosen menyuruh menunjukkan kode programnya langsung di laptop, buka berkas mana saja?
* **Jawaban Cepat & Tepat**:
  1. Untuk **Authentication & Bcrypt**: Buka `backend/src/routes/auth.routes.js`
  2. Untuk **Authorization & JWT Middleware**: Buka `backend/src/middleware/auth.js`
  3. Untuk **Accountability & Transaksi**: Buka `backend/src/routes/transaction.routes.js`
  4. Untuk **Audit Log Trail**: Buka `backend/src/db/database.js` (fungsi `addAuditLog`) dan file log `backend/data/audit_log.json`
  5. Untuk **Frontend Kasir**: Buka `frontend/src/views/PosView.vue`
