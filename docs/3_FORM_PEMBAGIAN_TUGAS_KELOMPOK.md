# FORM PEMBAGIAN TUGAS KELOMPOK
**Mata Kuliah**: Keamanan Informasi / Rekayasa Perangkat Lunak  
**Judul Tugas Besar**: Implementasi Konsep A5 pada Sistem Web Kasir Sepatu Nike  
**Nama Kelompok**: Kelompok POS Keamanan Informasi  
**Kelas / Semester**: TI-2024 / Semester 5  

---

### A. IDENTITAS ANGGOTA KELOMPOK

| No | Nama Lengkap Mahasiswa | NIM / NPM | Peran Utama (*Role*) | Persentase Kontribusi |
|:--:|:-----------------------|:---------:|:---------------------|:---------------------:|
| 1  | [Nama Ketua Kelompok]   | [NIM 1]   | Project Lead & Security Backend | 25% |
| 2  | [Nama Anggota 2]       | [NIM 2]   | Frontend Developer (Vue.js) | 25% |
| 3  | [Nama Anggota 3]       | [NIM 3]   | Database & API Integration  | 25% |
| 4  | [Nama Anggota 4]       | [NIM 4]   | Security Testing & Dokumentasi | 25% |

*Catatan: Ganti nama dan NIM di atas sesuai nama kelompok Anda.*

---

### B. RINCIAN DISTRIBUSI PEKERJAAN

#### 1. Mahasiswa 1: [Nama Ketua Kelompok] (Project Lead & Security Backend)
- **Tanggung Jawab**:
  - Merancang arsitektur backend menggunakan Node.js dan Express.
  - Mengimplementasikan konsep A5: **Authentication** (Bcrypt Salting & JWT generation).
  - Mengimplementasikan konsep A5: **Authorization** (Middleware `authenticateToken`).
  - Mengonfigurasi secret key dan masa kedaluwarsa sesi token.

#### 2. Mahasiswa 2: [Nama Anggota 2] (Frontend Developer)
- **Tanggung Jawab**:
  - Membangun antarmuka pengguna (*User Interface*) berbasis Vue.js 3 dan Tailwind CSS.
  - Membangun halaman login responsif beserta penanganan pesan error autentikasi.
  - Membangun layar kasir satu halaman (*single-view*) untuk katalog sepatu Nike dan keranjang belanja.
  - Mengimplementasikan proteksi rute frontend menggunakan *Navigation Guards* Vue Router.

#### 3. Mahasiswa 3: [Nama Anggota 3] (Database & API Integration)
- **Tanggung Jawab**:
  - Menyusun struktur database katalog sepatu Nike (Air Force 1, Dunk Low, Jordan 1, Air Max 90).
  - Menghubungkan komunikasi data antara Frontend dan Backend menggunakan Axios HTTP Client.
  - Mengimplementasikan logika pemotongan stok sepatu per ukuran (EU 40–43) saat checkout.
  - Membangun komponen cetak struk nota belanja (*thermal print format*).

#### 4. Mahasiswa 4: [Nama Anggota 4] (Security Testing & Dokumentasi)
- **Tanggung Jawab**:
  - Mengimplementasikan konsep A5: **Accountability & Audit Trail** (`audit_log.json`).
  - Melakukan pengujian keamanan (*security testing*): pengujian bypass token, pengujian input negatif, dan brute-force login.
  - Menyusun dokumen penjelasan A5 pada setiap proses sistem.
  - Menyusun dokumen arsitektur keamanan dan panduan wawancara individu.

---

### C. LEMBAR PENGESAHAN KELOMPOK

Kami menyatakan bahwa seluruh anggota yang tercantum di atas telah berkontribusi aktif dan memahami alur kerja serta implementasi keamanan A5 pada sistem yang kami bangun.

Tanggal: 24 November 2026  

| Mahasiswa 1 (Ketua) | Mahasiswa 2 | Mahasiswa 3 | Mahasiswa 4 |
|:---:|:---:|:---:|:---:|
| <br><br>*( .................................. )* | <br><br>*( .................................. )* | <br><br>*( .................................. )* | <br><br>*( .................................. )* |
