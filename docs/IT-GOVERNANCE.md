# Rancangan Tata Kelola TI | Si Lapis Labu (Lapis Labu AI Expense Tracker)

## Ringkasan

Dokumen ini berisi analisis tata kelola TI pada proyek capstone Si Lapis Labu, disusun untuk memenuhi konversi mata kuliah Tata Kelola IT. Isinya mencakup pembedaan tata kelola dan manajemen, pemetaan pemangku kepentingan, matriks RACI, penerapan konsep COBIT 2019 pada skala UMKM, *goal cascade*, serta evaluasi tujuan terpilih. Kontrol utama (hak akses dua peran, *hash* password, validasi, log login, input manual sebagai cadangan) sudah berjalan di aplikasi.

## 1. Tata Kelola TI dan Manajemen TI

Tata kelola TI memastikan penggunaan TI sesuai kebutuhan usaha: mengevaluasi pilihan, memberi arahan, dan memantau hasil. Manajemen TI menjalankan arahan tersebut: merencanakan, membangun, mengoperasikan, dan memantau kegiatan sehari-hari.

| Aspek | Tata kelola | Manajemen |
|---|---|---|
| Kegiatan | Evaluasi, arahan, pemantauan | Rencana, bangun, jalankan, pantau |
| Penanggung jawab di Lapis Labu | Pemilik | PIC operasional dan Admin |
| Contoh | Memutuskan siapa boleh mengakses data pengeluaran | Mencatat dan mengoreksi nota |

Karena usahanya kecil, Pemilik juga menjalankan satu tugas manajemen, yaitu membuat akun pengguna (menu Pengguna, khusus Owner).

## 2. Pemangku Kepentingan

| Pemangku kepentingan | Kepentingan | Peran |
|---|---|---|
| Ibu Oktifani Puji Fitriani (Pemilik) | Pengeluaran terpantau dan akurat | Pengambil keputusan, akun Owner |
| Mba Tina (PIC) | Operasional harian lancar | Pengawas, penghubung dengan tim |
| Admin operasional | Pencatatan mudah dan cepat | Pengguna utama, akun Admin |
| Staf belanja | Nota tidak hilang | Menyerahkan nota |
| Tim Labubu (A26-CS122) | Aplikasi berjalan sesuai kebutuhan | Pengembang |

### 2.1 Matriks RACI

R = pelaksana, A = penanggung jawab akhir, C = dimintai masukan, I = diberi informasi.

| Aktivitas | Pemilik | PIC | Admin | Staf belanja | Tim pengembang |
|---|---|---|---|---|---|
| Menentukan hak akses data | A | C | I | - | R |
| Mengelola akun pengguna | A/R | C | I | - | C |
| Menyerahkan nota belanja | I | A | I | R | - |
| Mencatat dan memeriksa nota | I | A | R | C | - |
| Memantau rekap pengeluaran | A/R | C | I | - | - |
| Menangani gangguan aplikasi | I | C | I | - | A/R |

## 3. COBIT 2019

COBIT dikembangkan oleh ISACA. Versi pertamanya terbit tahun 1996 sebagai acuan audit TI, lalu berkembang menjadi kerangka tata kelola. COBIT 5 terbit tahun 2012 dan diperbarui menjadi COBIT 2019. COBIT 2019 memuat 40 tujuan tata kelola dan manajemen dalam 5 domain.

| Versi | Tahun | Fokus |
|---|---|---|
| COBIT 1 | 1996 | Audit TI |
| COBIT 2 | 1998 | Kontrol TI |
| COBIT 3 | 2000 | Manajemen TI |
| COBIT 4.0 / 4.1 | 2005 / 2007 | Tata kelola TI |
| COBIT 5 | 2012 | Tata kelola dan manajemen TI seluruh organisasi |
| COBIT 2019 | 2018 | Faktor desain dan area fokus |

| Domain | Jenis | Jumlah tujuan |
|---|---|---|
| EDM (*Evaluate, Direct and Monitor*) | Tata kelola | 5 |
| APO (*Align, Plan and Organize*) | Manajemen | 14 |
| BAI (*Build, Acquire and Implement*) | Manajemen | 11 |
| DSS (*Deliver, Service and Support*) | Manajemen | 6 |
| MEA (*Monitor, Evaluate and Assess*) | Manajemen | 4 |

### 3.1 Prinsip sistem tata kelola

| Prinsip | Penerapan |
|---|---|
| Memberi nilai bagi pemangku kepentingan | Fitur fokus pada masalah prioritas: pencatatan pengeluaran |
| Pendekatan menyeluruh | Memperhatikan orang, proses, data, dan aplikasi sekaligus |
| Sistem tata kelola dinamis | Ditinjau ulang jika kebutuhan atau risiko berubah |
| Tata kelola berbeda dari manajemen | Pemilik mengarahkan, Admin menjalankan |
| Disesuaikan dengan kebutuhan organisasi | Dibuat sederhana sesuai skala UMKM |
| Mencakup seluruh organisasi | Mencakup alur dari belanja sampai pemantauan oleh Pemilik |

### 3.2 Komponen tata kelola

| Komponen | Di Lapis Labu |
|---|---|
| Proses | Terima nota, pindai atau input, periksa, simpan, pantau rekap |
| Struktur organisasi | Pemilik, PIC, Admin, staf belanja |
| Prinsip, kebijakan, kerangka | Hak akses Admin dan Owner |
| Informasi | Data nota, rekap pengeluaran, log AI |
| Budaya, etika, perilaku | Nota langsung dicatat; hasil AI diperiksa sebelum disimpan |
| Orang, keterampilan, kompetensi | Admin memahami cara memakai aplikasi lewat buku panduan |
| Layanan, infrastruktur, aplikasi | Web React, REST API Express, layanan AI, Supabase, Vercel, Railway |

## 4. Area Fokus dan Faktor Desain

**Area fokus:** usaha kecil dan menengah (UMKM).

| Faktor desain | Penilaian | Alasan |
|---|---|---|
| Strategi usaha | Efisiensi biaya | Harga bahan baku naik, harga jual sulit dinaikkan |
| Tujuan perusahaan | Informasi pengeluaran akurat | Lihat bagian 5 |
| Profil risiko | Data hilang, salah catat, akses tanpa izin | `docs/PROJECT-MANAGEMENT.md` bagian 8.1 dan `docs/SECURITY.md` |
| Masalah TI saat ini | Pencatatan manual dan terpisah | Hasil wawancara |
| Lanskap ancaman | Normal | Usaha kecil, aplikasi dapat diakses publik |
| Kepatuhan | Normal | Data usaha dan akun pengguna perlu dijaga |
| Peran TI | Pendukung | Produksi dan penjualan tidak bergantung pada aplikasi ini |
| Model sumber daya | Cloud | Supabase, Vercel, Railway, Streamlit Cloud |
| Metode implementasi | Agile (iterasi mingguan) | Jadwal capstone 4 minggu |
| Adopsi teknologi | Pengikut | Memakai teknologi yang sudah tersedia |
| Ukuran usaha | Kecil (kelompok SME) | Kategori UMKM |

## 5. Goal Cascade

| Kebutuhan pemangku kepentingan | Tujuan perusahaan | Tujuan penyelarasan TI | Tujuan COBIT |
|---|---|---|---|
| Pengeluaran dapat dipantau dengan akurat | EG07 Kualitas informasi manajemen | AG10 Kualitas informasi manajemen TI | APO14, MEA01 |
| Pencatatan lebih mudah dan teratur | EG08 Optimasi fungsi proses bisnis | AG08 Dukungan proses bisnis lewat aplikasi | BAI03 |
| Data tidak hilang dan tidak diakses sembarangan | EG06 Kelangsungan dan ketersediaan layanan | AG07 Keamanan informasi dan privasi | EDM03, APO13, DSS04, DSS05 |

Pemilihan tujuan disederhanakan oleh tim sesuai skala UMKM.

## 6. Analisis Tujuan Terpilih

### EDM03: Memastikan Optimasi Risiko
- **Penerapan:** daftar risiko dan penanganannya terdokumentasi di `docs/PROJECT-MANAGEMENT.md` bagian 8.1.

### APO13: Mengelola Keamanan
- **Penerapan:** login dua peran, password di-hash (bcrypt), validasi file unggahan, kunci rahasia di server (`docs/SECURITY.md`). Password demo telah dihapus dari `README.md` publik.

### APO14: Mengelola Data
- **Penerapan:** kamus data (`data-science/docs/data_dictionary.md`), kesepakatan format data, dataset bersih. Data primer dan *dummy* dibedakan lewat kolom `sumber_data`.

### BAI03: Mengelola Identifikasi dan Pembangunan Solusi
- **Penerapan:** kebutuhan dari wawancara, desain Figma (`DESIGN.md`), repositori GitHub, pengujian API (`backend/postman/`), dan demo UMKM (18 Desember 2026).

### DSS04: Mengelola Kelangsungan
- **Penerapan:** input manual tersedia sebagai *fallback* jika pembacaan nota oleh AI gagal (`docs/SERVICE-CATALOG-SLA.md`).

### DSS05: Mengelola Layanan Keamanan
- **Penerapan:** pembatasan percobaan login, *rate limit*, header keamanan, dan log login (`docs/SECURITY.md`).

### MEA01: Memantau Kinerja

| Indikator | Target | Hasil (selaras `docs/USABILITY-AND-KPI-LOG.md` 9.3) |
|---|---|---|
| Waktu mencatat satu nota | Kurang dari 90 detik | **60 detik** — memenuhi target (`TC-067`) |
| Ketepatan baca nominal dan tanggal | Minimal 80% | **100%** untuk nota yang jelas; nota buram/bukan nota/PDF divalidasi & *fallback* ke input manual (`TC-009`) |