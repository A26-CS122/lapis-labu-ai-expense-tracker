# Rancangan Tata Kelola TI | Si Lapis Labu (Lapis Labu AI Expense Tracker)

## Ringkasan

Dokumen ini berisi analisis tata kelola TI pada proyek capstone Si Lapis Labu, disusun untuk memenuhi konversi mata kuliah Tata Kelola IT. Isinya pembedaan tata kelola dan manajemen, pemetaan pemangku kepentingan, penerapan konsep COBIT 2019 pada skala UMKM, serta rekomendasi. Sebagian kontrol sudah ada di aplikasi (hak akses dua peran, *hash* password, validasi, log login, input manual sebagai cadangan). Rekomendasi pada bagian 7 adalah usulan tindak lanjut dan belum semuanya dijalankan.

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

### 2.1 Matriks RACI (usulan)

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

| Prinsip | Penerapan yang diusulkan |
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
| Prinsip, kebijakan, kerangka | Hak akses Admin dan Owner (kebijakan tertulis belum ada) |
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
| Profil risiko | Data hilang, salah catat, akses tanpa izin | Project Plan bagian 5 dan `SECURITY.md` |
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
- **Sudah ada:** daftar risiko dan cara penanganannya di Project Plan (`docs/PROJECT-CHARTER.md` bagian 8.1).
- **Kekurangan:** Pemilik belum punya jadwal untuk meninjau risiko.
- **Rekomendasi:** Pemilik meninjau risiko dan hak akses setiap 3 bulan.

### APO13: Mengelola Keamanan
- **Sudah ada:** login dua peran, password di-hash (bcrypt), validasi file unggahan, kunci rahasia di server (`SECURITY.md`).
- **Kekurangan:** belum ada kebijakan keamanan tertulis; password akun demo tercantum di `README.md` publik.
- **Rekomendasi:** buat kebijakan singkat dan ganti password demo sebelum memakai data asli.

### APO14: Mengelola Data
- **Sudah ada:** kamus data (`data-science/docs/data_dictionary.md`), kesepakatan format data, dataset bersih.
- **Kekurangan:** data primer baru 45 dari 1.000 baris (4,5%), sisanya *dummy*. Aturan penyimpanan dan penghapusan data belum ada.
- **Rekomendasi:** pisahkan data *dummy* sebelum dipakai nyata dan tentukan lama penyimpanan data serta foto nota.

### BAI03: Mengelola Identifikasi dan Pembangunan Solusi
- **Sudah ada:** kebutuhan dari wawancara, desain Figma (`DESIGN.md`), repositori GitHub, pengujian API.
- **Kekurangan:** hasil uji coba oleh UMKM belum dicatat di dokumen ini.
- **Rekomendasi:** lakukan uji coba dengan Admin dan Pemilik, lalu catat masukan dan perbaikannya.

### DSS04: Mengelola Kelangsungan
- **Sudah ada:** input manual jika pembacaan nota oleh AI gagal (`docs/SERVICE-CATALOG-SLA.md`).
- **Kekurangan:** prosedur *backup* dan pemulihan data belum ditemukan. Input manual tidak membantu jika server atau database mati.
- **Rekomendasi:** *backup* database mingguan, uji pemulihan, dan catat sementara di buku jika aplikasi tidak bisa diakses.

### DSS05: Mengelola Layanan Keamanan
- **Sudah ada:** pembatasan percobaan login, *rate limit*, header keamanan, log login (`SECURITY.md`).
- **Kekurangan:** dashboard Streamlit dan layanan AI belum punya autentikasi sendiri; daftar token *logout* hilang saat server dimulai ulang; log belum dirotasi.
- **Rekomendasi:** lindungi dashboard dan layanan AI dengan autentikasi, simpan daftar token di database, dan atur penyimpanan log.

### MEA01: Memantau Kinerja

| Indikator | Target | Hasil |
|---|---|---|
| Waktu mencatat satu nota | Kurang dari 90 detik | Memenuhi target |
| Ketepatan baca nominal dan tanggal | Minimal 80% | Memenuhi target |

## 7. Rekomendasi Prioritas

| No | Rekomendasi | Penanggung jawab | Waktu | Tujuan | Status |
|---|---|---|---|---|---|
| 1 | Hapus password demo dari README dan ganti password akun | Tim pengembang | Sebelum dipakai nyata | APO13 | Sudah dilakukan |
| 2 | *Backup* database dan uji pemulihan | Ketua tim | Sebelum dipakai nyata, lalu mingguan | DSS04 | Direncanakan |
| 3 | Tetapkan penanggung jawab dan jalur lapor gangguan | Pemilik dan ketua tim | Saat serah terima | EDM03 | Alur sudah dirancang (7.1), menunggu persetujuan Pemilik |
| 4 | Pantau indikator kinerja | PIC, dibantu ketua tim | Bulanan | MEA01 | Dimulai setelah aplikasi dipakai |

### 7.1 Alur lapor gangguan

1. Pemilik menghubungi ketua tim (Khairunisa Aprilia).
2. Ketua tim mencatat dan mendiskusikannya dengan tim.
3. Tim memeriksa dan memperbaiki.
4. Tim menguji kembali.
5. Ketua tim memberi tahu Pemilik bahwa masalah sudah selesai.

Jam layanan dan target waktu mengikuti `docs/SERVICE-CATALOG-SLA.md`.

### 7.2 Rencana *backup*

- Database diekspor dengan `pg_dump` atau Supabase CLI setiap minggu.
- Berkas disimpan di laptop ketua tim dan Google Drive privat, bukan di repositori GitHub.
- Foto nota di Supabase Storage diunduh terpisah.
- Pemulihan diuji ke database percobaan.

### 7.3 Pemantauan bulanan

PIC memeriksa: apakah nota rutin dicatat, berapa kali pindai nota gagal (tabel `ai_logs`), berapa gangguan yang dilaporkan, dan keluhan pengguna.
