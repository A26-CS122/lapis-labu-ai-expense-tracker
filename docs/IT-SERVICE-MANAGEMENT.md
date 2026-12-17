# Manajemen Layanan Teknologi Informasi — SI Lapis Labu

> Status dokumen: draf dokumentasi akademik. Dokumen ini membedakan layanan yang direncanakan/tersedia secara teknis dari proses ITSM formal yang belum dibuktikan. Sesuaikan setiap bagian dengan konfigurasi dan bukti aktual repository sebelum menyatakan implementasi selesai.

## 1. Konteks Layanan dan Kerangka ITIL

SI Lapis Labu merupakan aplikasi pencatatan pengeluaran operasional untuk membantu Admin Operasional memasukkan transaksi dan Pemilik memantau rekap pengeluaran. Nilai layanan yang dituju adalah pencatatan yang lebih terstruktur, kemudahan penelusuran transaksi, serta ketersediaan informasi pengeluaran untuk evaluasi operasional.

Pihak terkait:
- **Pemilik (Owner):** penerima informasi dan pihak yang menggunakan laporan untuk mengevaluasi pengeluaran.
- **Admin Operasional:** pengguna yang memasukkan atau memeriksa transaksi.
- **Tim pengembang/pengelola teknis:** pihak yang membangun, mengintegrasikan, melakukan deployment, dan menangani masalah aplikasi.

Dokumen ini menggunakan istilah dan pendekatan **ITIL 4**. ITIL 4 berpusat pada Service Value System (SVS), Service Value Chain, guiding principles, governance, service management practices, dan continual improvement. Tahapan service lifecycle lima fase merupakan struktur ITIL v3, sehingga tidak boleh disebut sebagai struktur utama ITIL 4.

## 2. Strategi dan Desain Layanan

### 2.1 Tujuan layanan

1. Menyediakan pencatatan pengeluaran operasional.
2. Memfasilitasi input transaksi manual dan pemindaian nota apabila layanan OCR tersedia.
3. Menyediakan penyimpanan dan penelusuran data transaksi.
4. Menyajikan rekap pengeluaran berdasarkan periode/kategori.
5. Membantu pengguna mengingat pencatatan transaksi melalui fitur pengingat jika fitur tersebut aktif.

### 2.2 Katalog layanan

| Layanan | Pengguna | Input | Output | Status bukti |
|---|---|---|---|---|
| Login dan pengelolaan akses | Admin, Owner | Kredensial pengguna | Sesi/akses sesuai peran | Perlu verifikasi source code |
| Pencatatan manual | Admin | Tanggal, nominal, kategori, keterangan, data transaksi | Data pengeluaran tersimpan | Perlu verifikasi endpoint/UI |
| Pemindaian nota | Admin | Foto/berkas nota | Hasil ekstraksi untuk diperiksa | Perlu verifikasi integrasi OCR/GenAI |
| Pengelolaan transaksi | Admin/Owner sesuai hak akses | Permintaan tambah/lihat/ubah/hapus | Data transaksi | Perlu verifikasi aturan otorisasi |
| Laporan dan dashboard | Owner/Admin sesuai hak akses | Filter periode/kategori | Rekap dan visualisasi | Perlu verifikasi sumber data dan akses |
| Pengingat | Pengguna terkait | Jadwal/aturan pengingat | Notifikasi | Perlu verifikasi mekanisme dan persistensi |

### 2.3 Desain teknis layanan

Berdasarkan rancangan teknologi proyek yang telah dibahas, komponen yang relevan meliputi:
- Frontend React untuk antarmuka pengguna.
- Backend Node.js/Express untuk API aplikasi.
- Layanan Python/FastAPI untuk fungsi AI/ML jika dipanggil oleh backend.
- Supabase PostgreSQL untuk penyimpanan data.
- Supabase Storage untuk berkas nota jika konfigurasi bucket digunakan.
- Vercel dan Railway sebagai platform deployment sesuai pembagian layanan.

**Penting:** sesuaikan diagram dan daftar ini dengan konfigurasi deployment terbaru. Jangan menuliskan suatu komponen sebagai layanan produksi jika hanya berjalan lokal atau belum diintegrasikan.

## 3. Transisi Layanan

Transisi layanan adalah proses membawa perubahan dari pengembangan ke lingkungan penggunaan. Pada proyek ini, praktik yang relevan meliputi:

1. Pengembangan perubahan pada branch kerja Git.
2. Pemeriksaan perubahan melalui review/merge sesuai alur tim.
3. Pengujian fungsi frontend, backend, database, dan integrasi AI.
4. Pengelolaan konfigurasi environment untuk setiap lingkungan.
5. Deployment ke platform hosting.
6. Pemeriksaan ulang aplikasi setelah deployment.

### 3.1 Kontrol perubahan dan rilis

| Aktivitas | Praktik/bukti yang perlu disimpan |
|---|---|
| Permintaan perubahan | Issue, task, atau catatan kebutuhan |
| Pengembangan | Branch dan commit Git |
| Review | Pull request atau bukti review bila digunakan |
| Pengujian | Hasil pengujian API/UI/integrasi |
| Rilis | Catatan versi, commit, atau deployment log |
| Konfigurasi | Daftar environment variable tanpa menampilkan nilai rahasia |

Git dan GitHub merupakan alat version control/kolaborasi. Keduanya tidak otomatis membuktikan adanya prosedur Change Enablement formal; prosedur, persetujuan, dan catatan perubahan perlu ditunjukkan secara terpisah.

## 4. Operasi Layanan

Aktivitas operasi yang relevan:
- Memastikan aplikasi web dapat diakses.
- Memastikan API dapat menerima dan memproses permintaan.
- Memastikan koneksi database dan penyimpanan berkas berjalan.
- Memeriksa kegagalan pemindaian atau penyimpanan transaksi.
- Menangani permintaan bantuan pengguna.
- Mencatat gangguan, dampak, penyebab, dan tindakan pemulihan.

### 4.1 Klasifikasi permintaan dan insiden

| Jenis | Contoh | Tindakan awal |
|---|---|---|
| Permintaan layanan | Permintaan bantuan penggunaan fitur | Catat pengguna, kebutuhan, dan tindak lanjut |
| Insiden akses | Pengguna tidak dapat login | Periksa kredensial, status layanan, dan log yang tersedia |
| Insiden transaksi | Data gagal disimpan | Periksa validasi, API, koneksi database, dan respons error |
| Insiden pemindaian | Foto nota gagal diproses | Periksa format/ukuran file, koneksi layanan AI, dan sediakan input manual |
| Insiden laporan | Rekap tidak tampil atau tidak sesuai | Periksa filter, query, hak akses, dan konsistensi data |

Tabel ini merupakan prosedur usulan. Sebut sebagai proses operasional yang sudah diterapkan hanya jika ada catatan insiden/permintaan nyata.

## 5. Peningkatan Layanan Berkelanjutan

Peningkatan layanan dapat dilakukan dengan siklus: identifikasi tujuan, ukur kondisi saat ini, tentukan target, lakukan perbaikan, ukur hasil, dan pertahankan perbaikan.

### 5.1 Indikator layanan yang disarankan

| Indikator | Cara ukur | Status |
|---|---|---|
| Ketersediaan aplikasi | Persentase waktu layanan dapat diakses | Belum ada angka tanpa monitoring |
| Keberhasilan API | Permintaan sukses dibanding total permintaan | Perlu log/monitoring |
| Waktu respons API | Rata-rata/persentil waktu respons | Perlu pengukuran |
| Keberhasilan simpan transaksi | Transaksi tersimpan dibanding percobaan simpan | Perlu pengukuran |
| Keberhasilan ekstraksi nota | Nota yang menghasilkan data sesuai dibanding nota diuji | Perlu dataset uji dan validasi |
| Waktu penyelesaian insiden | Waktu laporan sampai pulih | Perlu catatan insiden |

### 5.2 CSI Register (template pengisian)

| ID | Masalah/peluang | Dampak | Tindakan perbaikan | PIC | Target | Status |
|---|---|---|---|---|---|---|
| CSI-01 | Hasil ekstraksi nota perlu diverifikasi pengguna | Risiko data transaksi tidak akurat | Sediakan langkah review/edit sebelum simpan | Tim aplikasi/Admin | Isi setelah disepakati | Usulan |
| CSI-02 | Pengingat perlu tetap tersedia saat proses aplikasi restart | Pengingat berpotensi tidak terkirim jika hanya disimpan di memori proses | Evaluasi scheduler persisten/layanan terjadwal dan penyimpanan status | Tim backend | Isi setelah disepakati | Usulan |
| CSI-03 | Belum ada metrik ketersediaan terukur | Gangguan sulit diketahui lebih awal | Tambahkan health check dan monitoring yang sesuai | Tim deployment | Isi setelah disepakati | Usulan |

CSI Register ini adalah template rekomendasi, bukan bukti bahwa perbaikan telah dilaksanakan.

## 6. Rancangan SLA, OLA, dan Service Desk

### 6.1 Rancangan SLA internal

SLA perlu disepakati oleh penyedia layanan dan pihak UMKM. Contoh target di bawah **hanya usulan awal**, bukan komitmen yang telah berlaku.

| Area | Contoh target usulan | Catatan |
|---|---|---|
| Jam dukungan | Disepakati bersama UMKM | Tentukan hari dan jam operasional |
| Respons insiden prioritas tinggi | Maksimal 1 hari kerja | Target respons, bukan jaminan pemulihan |
| Respons insiden normal | Maksimal 2 hari kerja | Sesuaikan kapasitas tim |
| Pemulihan layanan | Berdasarkan prioritas dan penyebab | Perlu target RTO/RPO bila diperlukan |
| Pemeliharaan terencana | Diberitahukan sebelumnya | Tentukan kanal pemberitahuan |

### 6.2 Rancangan OLA

OLA merupakan kesepakatan internal antar pihak yang mendukung SLA. Untuk proyek ini, OLA dapat membagi tanggung jawab antara pengelola frontend, backend, data/AI, dan deployment. OLA formal belum dapat diklaim tanpa dokumen persetujuan dan pembagian waktu layanan.

### 6.3 Rancangan service desk sederhana

1. Pengguna menyampaikan masalah kepada kontak/admin dukungan yang disepakati.
2. Laporan dicatat: waktu, pelapor, fitur, uraian, dampak, dan bukti.
3. Masalah diklasifikasikan sebagai permintaan layanan atau insiden.
4. PIC teknis ditentukan.
5. Pengguna menerima informasi perkembangan.
6. Setelah selesai, dilakukan konfirmasi dan pencatatan penyebab/tindakan.

## 7. Bukti Repository yang Perlu Ditautkan

Lengkapi tautan aktual setelah memeriksa repository:
- Dokumentasi API dan endpoint.
- Source code frontend dan backend.
- Integrasi Express dengan FastAPI.
- Skema/database migration atau SQL.
- Konfigurasi deployment (tanpa secret).
- Implementasi notifikasi/pengingat.
- Test API dan hasil pengujian.
- Log deployment/monitoring jika tersedia.

## 8. Kesimpulan

Proyek SI Lapis Labu memiliki implementasi teknis yang relevan dengan penyediaan layanan TI melalui aplikasi web, API, database, storage, integrasi layanan AI, dan deployment. Pemetaan ke ITIL/ITSM juga dapat dilakukan melalui analisis katalog layanan, transisi, operasi, pengukuran, dan continual improvement. Namun, SLA, OLA, service desk, incident management formal, dan CSI yang berjalan harus dibuktikan dengan kesepakatan serta catatan operasional; jika belum, statusnya adalah rancangan atau rekomendasi.
