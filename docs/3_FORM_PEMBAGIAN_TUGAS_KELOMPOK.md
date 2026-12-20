# FORM PEMBAGIAN TUGAS KELOMPOK
**Mata Kuliah:** Keamanan Informasi  
**Judul Tugas Besar:** Penerapan Konsep A5 pada Setiap Proses Aplikasi Web Kasir Sepatu Nike (KicksVault POS)  
**Dosen Pengampu:** Novriyanto, S.T., M.Sc.  
**Program Studi:** Teknik Informatika — UIN Sultan Syarif Kasim Riau  

---

### TABEL PEMBAGIAN TUGAS & KONTRIBUSI KONSEP A5

| No | Nama Mahasiswa | NIM | Peran | Rincian Tugas & Kontribusi Nyata | Paraf |
|:--:|:---------------|:---:|:------|:---------------------------------|:-----:|
| 1 | Sandi Setianto | `12450112077` | **Ketua & Security Specialist** | Merancang arsitektur A5 backend (`server.js`, `auth.controller.js`, `auth.middleware.js`, `rateLimiter.middleware.js`); implementasi **Authentication** (Bcrypt, JWT, mitigasi Brute Force Lockout 60 detik / `429`), **Authorization** (`authenticateToken`, RBAC `authorizeRoles('admin')` / `403`), dan pengujian keamanan API (`401`, `403`, `404`). | `[.......]` |
| 2 | Dzikra Ahyaa Tsabitah | `12450120192` | **Frontend Dev (Storefront / Kasir)** | Membangun halaman Login, katalog sepatu Nike, keranjang kasir, dan struk nota (`LoginView.vue`, `PosView.vue`, `ReceiptModal.vue`); menerapkan **Authentication** (tampilan lockout 60 detik & penyimpanan JWT di `stores/auth.js`), **Access Control** (interceptor Axios header `Bearer` serta pemisahan `401` vs `403` di `api/index.js`, validasi batas stok EU 40–43 & nominal uang bayar), dan **Accountability** (tampilan identitas kasir pada struk nota). | `[.......]` |
| 3 | Nabila Putri Ramadhani | `12450120162` | **Frontend Dev (Admin Panel & Audit)** | Mengembangkan halaman Admin Dashboard & Kelola Stok (`AdminProductsView.vue`), `Navbar.vue`, dan Pusat Audit Keamanan (`AuditView.vue`); menerapkan **Authorization** (Vue Router *Navigation Guard* `router.beforeEach`, penyembunyian menu `v-if="isAdmin"`, halaman **Error 403 Forbidden** `ForbiddenView.vue`) serta **Auditing** (statistik KPI, filter 5A/Severity, Export CSV, Reset Log, & verifikasi log audit). | `[.......]` |
| 4 | Melissa Amanda | `12450120517` | **Database & Tech Writer** | Merancang & menghubungkan database relasional MySQL XAMPP (`db_kasir_nike_a5.sql`, `database.js`, `seed.js`: 6 tabel termasuk `users`, `transactions`, `audit_logs`); menerapkan **Authentication & Authorization** (hash Bcrypt & `role ENUM`), **Access Control** (*parameterized query* anti SQL Injection, transaksi SQL `FOR UPDATE`, Anti Price Tampering di `transaction.validation.js`), **Accountability** (`cashier_id` FK & `cashier_name`), **Auditing** (`audit_logs`), serta menyusun laporan tugas besar dan berkas administrasi tim. | `[.......]` |
