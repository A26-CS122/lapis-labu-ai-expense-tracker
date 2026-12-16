# Manajemen Layanan TI | Si Lapis Labu (Lapis Labu AI Expense Tracker)

## 1. ITIL

### 1.1 Sejarah, tujuan, dan manfaat

ITIL berawal pada 1980-an dari lembaga pemerintah Inggris (CCTA). Versi 2 terbit sekitar 2000, versi 3 pada 2007 (diperbarui 2011), ITIL 4 pada 2019, dan ITIL (Version 5) pada 2026. ITIL sekarang dikelola PeopleCert.

Tujuannya menyelaraskan layanan TI dengan kebutuhan usaha. Manfaatnya: peran jelas, gangguan tertangani teratur, dan layanan terus diperbaiki.

Dokumen ini memakai **siklus hidup layanan ITIL v3** karena sesuai dengan capaian mata kuliah.

### 1.2 Layanan, pihak terkait, dan nilai

**Layanan:** pencatatan dan pemantauan pengeluaran operasional lewat web.

| Pihak | Peran |
|---|---|
| Pemilik (Ibu Oktifani Puji Fitriani) | Pelanggan layanan, memantau pengeluaran |
| Admin operasional | Pengguna harian |
| Ketua tim (Khairunisa Aprilia) | Kontak pertama dan penanggung jawab layanan |
| Tim pengembang (A26-CS122) | Dukungan teknis |
| Penyedia *cloud* (Vercel, Railway, Supabase, Streamlit Cloud) dan Google Gemini | Pemasok |

**Nilai:** pengeluaran tercatat di satu tempat, risiko nota hilang berkurang, dan Pemilik bisa memantau kapan saja.

## 2. Siklus Hidup, Fungsi, dan Peran

| Tahap | Proses utama | Di Si Lapis Labu |
|---|---|---|
| *Service Strategy* | Menentukan nilai dan prioritas | Fokus pada pencatatan pengeluaran |
| *Service Design* | Katalog, tingkat layanan, ketersediaan | Bagian 4 |
| *Service Transition* | Perubahan, rilis, konfigurasi | Bagian 5 |
| *Service Operation* | Insiden, masalah, permintaan | Bagian 6 |
| *Continual Service Improvement* | Ukur dan perbaiki | Bagian 7 |

| Fungsi atau peran | Dipegang oleh |
|---|---|
| *Service desk* | Ketua tim (Khairunisa Aprilia) |
| Manajemen teknis (server, database) | Tim Full-Stack (Khairunisa, Maifariza, Zahraturramadhani) |
| Manajemen aplikasi | Tim Full-Stack, AI (Fachri), dan Data Science (Dinda, Grace) |
| Pemilik layanan (*service owner*) | Ketua tim (Khairunisa Aprilia) |

## 3. Strategi Layanan

| Aspek | Analisis |
|---|---|
| Kebutuhan | Nota sering hilang dan pengeluaran lupa dicatat |
| Pengguna | Admin dan Pemilik |
| Nilai yang ditawarkan | Catat dari foto nota dan rekap otomatis |
| Kekuatan | Dibuat sesuai masalah UMKM; ada input manual sebagai cadangan |
| Kelemahan | Tim mahasiswa dengan waktu terbatas; bergantung pada layanan pihak ketiga |
| Biaya | Memakai paket gratis; batasnya perlu dipantau |
| Prioritas | Alur catat dan rekap didahulukan |

## 4. Perancangan Layanan

### 4.1 Katalog layanan

| Kode | Layanan | Pengguna |
|---|---|---|
| L1 | Pindai nota (OCR & klasifikasi kategori) | Admin |
| L2 | Input, ubah, dan hapus pengeluaran | Admin |
| L3 | Laporan dan ekspor PDF | Admin, Pemilik |
| L4 | Dashboard analitik (Streamlit embed) | Pemilik |
| L5 | Pengingat harian | Admin |
| L6 | Pengelolaan akun | Pemilik |
| L7 | Bantuan dan lapor gangguan | Admin, Pemilik |

### 4.2 SLA (antara tim dan UMKM)

**Jam layanan:** setiap hari, 08.00 sampai 20.00 WITA.
**Kanal:** WhatsApp ke ketua tim.
**Masa berlaku:** 24 Desember sampai 31 Desember 2026 (periode demo dan uji coba lapangan UMKM).

| Prioritas | Contoh | Respons pertama | Target selesai |
|---|---|---|---|
| P1 Berat | Aplikasi tidak bisa dibuka, data hilang | Maksimal 2 jam | Maksimal 1 hari |
| P2 Sedang | Pindai nota gagal (input manual masih bisa) | Maksimal 6 jam | Maksimal 3 hari |
| P3 Ringan | Tampilan kurang rapi, pertanyaan pemakaian | Maksimal 1 hari | Sesuai jadwal perbaikan |

Waktu dihitung dalam jam layanan. Laporan di luar jam layanan dihitung mulai pukul 08.00 berikutnya.

**Ketersediaan:** target 95% pada jam layanan setiap bulan.

**Kewajiban UMKM:** melapor lewat kanal yang disepakati, menyertakan screenshot, dan menjaga kerahasiaan password.

**Pengecualian:** gangguan penyedia *cloud*, Google Gemini, atau internet pengguna.

### 4.3 OLA (kesepakatan internal tim)

| Tim | Tanggung jawab | Batas menanggapi ketua |
|---|---|---|
| Full-Stack | Web, API, database, *deployment* | 4 jam untuk P1 |
| AI | Pembacaan nota dan klasifikasi | 6 jam |
| Data Science | Dashboard dan data | 1 hari |

Jika ketua berhalangan, kontak pengganti: Maifariza Aulia Dyas atau Zahraturramadhani (Tim Full-Stack).

### 4.4 Ketersediaan dan kapasitas

- Jika AI gagal atau lambat (`AI_TIMEOUT_MS`), pencatatan dilanjutkan dengan input manual.
- Jika aplikasi tidak bisa dibuka, Admin menyimpan nota dan mencatat sementara di buku.
- Kuota dan batas paket gratis diperiksa setiap minggu.

## 5. Transisi Layanan

### 5.1 Manajemen perubahan

Ajukan, nilai dampak, setujui (ketua), kerjakan di *branch*, uji, gabungkan ke `main`, lalu beri tahu UMKM. Perubahan darurat untuk P1 boleh dikerjakan lebih dulu, lalu dicatat.

### 5.2 Manajemen rilis

Sebelum rilis: tes API lulus, alur utama dicoba, dan versi sebelumnya bisa dikembalikan. Rilis dilakukan di luar jam sibuk UMKM.

### 5.3 Manajemen konfigurasi

| Item | Lokasi |
|---|---|
| Kode sumber | Repositori GitHub (`A26-CS122/lapis-labu-ai-expense-tracker`) |
| Front-End | Vercel |
| Back-End dan layanan AI | Railway |
| Database dan foto nota | Supabase |
| Dashboard | Streamlit Community Cloud |
| Pengaturan rahasia | *Environment variable* di tiap platform (`.env.example`) |

### 5.4 Serah terima

Buku panduan (User Manual), video singkat, akun dengan password baru, dan sesi latihan untuk Admin dan Pemilik.

## 6. Operasi Layanan

| Proses | Langkah |
|---|---|
| Insiden (ada yang rusak) | Lapor, catat, tentukan prioritas, tangani, konfirmasi ke pelapor, tutup |
| Masalah (insiden berulang) | Cari akar penyebab, perbaiki, dokumentasikan |
| Permintaan layanan | Misalnya akun baru atau reset password; dicatat dan dikerjakan |

**Log insiden dan permintaan (selama pengembangan & pengujian)**

| No | Tanggal | Pelapor | Jenis | Prioritas | Uraian | Waktu respons | Waktu selesai | Status |
|---|---|---|---|---|---|---|---|---|
| 1 | 14 Des 2026 | Tim Penguji | Insiden (`BG-001`) | P1 | Akses URL langsung tanpa sesi login sempat tidak dialihkan ke `/login` di Vercel | Hari yang sama | 14 Des 2026 (tambah `vercel.json`) | Selesai |
| 2 | 15 Des 2026 | Tim Penguji | Insiden (`BG-002`) | P2 | Duplikasi pencatatan nota saat simpan dua kali | Hari yang sama | 15 Des 2026 (perbaikan validasi/handler) | Selesai |

## 7. Peningkatan Layanan Berkelanjutan

| Ukuran | Target | Hasil |
|---|---|---|
| Respons P1 sesuai SLA | Minimal 90% | [isi setelah periode uji coba UMKM] |
| Ketersediaan | Minimal 95% | [isi setelah periode uji coba UMKM] |
| Waktu satu pencatatan | Kurang dari 90 detik | [isi setelah uji `TC-067`] |
| Penilaian UMKM | Minimal 4 dari 5 | [isi setelah survei UMKM 24–31 Des 2026] |

**CSI Register**

| No | Perbaikan | Manfaat | Prioritas | Penanggung jawab | Status |
|---|---|---|---|---|---|
| 1 | *Backup* database dan uji pemulihan (`SECURITY.md`, `IT-GOVERNANCE.md`) | Data bisa dipulihkan | Tinggi | Full-Stack | Belum |
| 2 | Autentikasi dashboard dan layanan AI (`SECURITY.md`) | Akses terbatas | Tinggi | Full-Stack, AI, DS | Belum |
| 3 | Pantau ketersediaan otomatis | Gangguan cepat diketahui | Sedang | Full-Stack | Belum |
| 4 | Perbaiki kontras teks putih di tombol *pumpkin* (`USABILITY-AND-KPI-LOG.md`) | Teks lebih terbaca (WCAG AA) | Sedang | Full-Stack | Belum |

## 8. Strategi Implementasi

| Tahap | Kegiatan |
|---|---|
| 1. Persiapan | Sepakati SLA dengan UMKM, tutup perbaikan prioritas tinggi, ganti password akun demo |
| 2. Serah terima | Latihan Admin dan Pemilik menggunakan User Manual |
| 3. Uji coba | Jalankan *service desk* lewat WhatsApp (24–31 Desember 2026) dan isi log |
| 4. Evaluasi | Tinjau ukuran kinerja dan CSI register, putuskan kelanjutan layanan bersama Pemilik |