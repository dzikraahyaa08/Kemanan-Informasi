# Web Kasir Sepatu Nike (Simpel & Praktis) 👟

Aplikasi web kasir penjualan sepatu brand **NIKE** yang dibuat sangat simpel, to-the-point, dan mudah dipahami, serta **telah mengimplementasikan Konsep A5 Keamanan Informasi**.

Dibuat dengan **Vue.js 3** (Frontend) dan **Node.js Express** (Backend).

---

## 📚 Dokumen Tugas Besar Keamanan Informasi (Lengkap)

Seluruh dokumen yang dipersyaratkan oleh dosen telah dibuat secara terstruktur pada folder `docs/`:

1. 📄 **[1. Penjelasan Konsep A5 di Setiap Proses Sistem](docs/1_PENJELASAN_KONSEP_A5_PADA_SISTEM.md)**  
   *Membahas detail implementasi Authentication, Authorization, Accountability, Auditability, dan Administration di setiap proses aplikasi.*
2. 📄 **[2. Dokumentasi Sistem Lengkap & Security Specification](docs/2_DOKUMENTASI_SISTEM_DAN_KEAMANAN.md)**  
   *Membahas arsitektur sistem, mitigasi ancaman, spesifikasi API REST, Bcrypt hashing, dan skema data.*
3. 📄 **[3. Form Pembagian Tugas Kelompok](docs/3_FORM_PEMBAGIAN_TUGAS_KELOMPOK.md)**  
   *Format pembagian peran (Project Lead, Frontend, Backend, Security/Testing) lengkap dengan persentase kontribusi.*
4. 📄 **[4. Form Anggota Tidak Bekerja](docs/4_FORM_ANGGOTA_TIDAK_BEKERJA.md)**  
   *Format evaluasi keaktifan kelompok (transparansi kontribusi anggota).*
5. 📄 **[5. Panduan Tanya Jawab Wawancara Dosen](docs/5_PANDUAN_TANYA_JAWAB_WAWANCARA_DOSEN.md)**  
   *Panduan wajib dibaca seluruh anggota kelompok agar siap menjawab pertanyaan individu dosen penguji dan terhindar dari nilai 0.*

---

## 🌟 Fitur Sederhana

1. **Halaman Login**:
   - Autentikasi kasir menggunakan token JWT & hash Bcrypt.
   - **Username**: `kasir`
   - **Password**: `kasir123`

2. **Layar Kasir (Hanya 1 Layar Praktis)**:
   - **Katalog Sepatu Nike**:
     - *Nike Air Force 1 '07 White* (Rp 1.549.000)
     - *Nike Dunk Low Retro 'Panda'* (Rp 1.850.000)
     - *Nike Air Jordan 1 Low* (Rp 2.199.000)
     - *Nike Air Max 90* (Rp 1.799.000)
   - Pilih ukuran sepatu (EU 40 - 43) dan klik **+ Beli**.
   - **Keranjang & Pembayaran**:
     - Atur jumlah (+ / -).
     - Total harga otomatis terhitung.
     - Input uang yang diterima &rarr; nominal **kembalian otomatis muncul**.
     - Tombol **Bayar & Cetak Struk**.

3. **Cetak Struk & Jejak Audit**:
   - Nota ringkas langsung muncul setelah bayar dan siap dicetak.
   - Seluruh transaksi dan login otomatis tercatat pada `backend/data/audit_log.json` sebagai bukti pilar *Accountability* & *Audit*.

---

## 🚀 Cara Menjalankan

Buka terminal di folder `c:\Users\ASUS\RPLBO`:

```bash
npm start
```

Buka di browser:
👉 **http://localhost:5000**
