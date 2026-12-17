# Manajemen Proyek Sistem Informasi — SI Lapis Labu

> Status dokumen: draf pemetaan akademik. Lengkapi tanggal, baseline, biaya, notulen, dan bukti persetujuan dari Project Plan/Project Brief asli. Jangan mengarang angka atau menyatakan proses formal berjalan tanpa bukti.

## 1. Konteks Proyek dan Siklus Hidup

Proyek SI Lapis Labu berfokus pada pengembangan aplikasi pencatatan pengeluaran operasional untuk UMKM Lapis Labu Samarinda. Permasalahan awal yang diidentifikasi adalah pencatatan pengeluaran yang masih manual, nota yang berisiko hilang/tercecer, dan transaksi yang dapat terlupa dicatat ketika aktivitas operasional sedang padat.

Siklus proyek yang dapat dipetakan:
1. **Inisiasi:** identifikasi masalah melalui komunikasi/wawancara dengan pemilik UMKM dan penetapan tujuan proyek.
2. **Perencanaan:** penyusunan Project Brief, Project Plan, ruang lingkup, pembagian PIC, kebutuhan sistem, dan rencana pekerjaan.
3. **Pelaksanaan:** pengembangan frontend, backend, database, layanan AI/ML, analisis data, dan dokumentasi.
4. **Pemantauan dan pengendalian:** pemeriksaan progres, koordinasi tim, pengelolaan source code, pengujian, dan integrasi.
5. **Penutupan:** validasi hasil, dokumentasi, presentasi/demonstrasi, serta serah terima bila dilakukan.

Jangan menyebut seluruh tahapan sebagai proses formal yang sudah terdokumentasi jika bukti tahap tertentu belum tersedia.

## 2. Piagam Proyek dan Integrasi

### 2.1 Ringkasan piagam proyek

| Elemen | Ringkasan |
|---|---|
| Nama proyek | SI Lapis Labu — AI Expense Tracker |
| Organisasi studi kasus | UMKM Lapis Labu Samarinda |
| Masalah | Pencatatan pengeluaran operasional manual dan risiko nota/transaksi tidak tercatat |
| Tujuan | Membantu digitalisasi pencatatan dan penyajian informasi pengeluaran |
| Pengguna utama | Admin Operasional dan Pemilik |
| Solusi | Aplikasi web dengan pencatatan manual, pemindaian nota/ekstraksi data, pengelolaan transaksi, dan laporan |
| Deliverable | Aplikasi, layanan backend/API, basis data, komponen AI/analitik sesuai ruang lingkup, dokumentasi, dan hasil pengujian |
| Batasan | Fitur di luar ruang lingkup harus mengikuti Project Brief/use case yang disetujui |
| Sponsor/pemilik kebutuhan | Pemilik UMKM (sesuaikan nama dan peran dengan dokumen interview) |
| Manajer/koordinator proyek | Isi sesuai Project Plan; jangan menetapkan nama jika dokumen tidak menetapkannya |

### 2.2 Integrasi sistem dan pekerjaan

Pekerjaan lintas bidang saling bergantung:
- Frontend membutuhkan kontrak API dan desain antarmuka.
- Backend membutuhkan skema database dan aturan akses.
- OCR/GenAI membutuhkan alur unggah nota, pemrosesan, dan validasi hasil.
- Data Science membutuhkan dataset, definisi kolom, preprocessing, dan target analisis/model.
- Deployment membutuhkan konfigurasi layanan, environment variables, dan pengujian konektivitas.

Dokumen integrasi perlu mencatat dependensi, format request/response, pemilik komponen, versi, serta hasil pengujian integrasi.

## 3. Ruang Lingkup, WBS, Jadwal, dan Sumber Daya

### 3.1 Ruang lingkup tingkat tinggi

Ruang lingkup harus mengikuti Project Brief/use case final. Berdasarkan deskripsi proyek yang tersedia, kelompok pekerjaan utama dapat ditulis sebagai berikut:
1. Analisis masalah dan kebutuhan UMKM.
2. Perancangan UI/UX dan prototype.
3. Perancangan database dan pengelolaan data.
4. Pengembangan frontend.
5. Pengembangan backend dan API.
6. Pengembangan/integrasi OCR dan GenAI.
7. Pengolahan data, EDA, dan klasifikasi ML bila termasuk deliverable final.
8. Integrasi komponen.
9. Pengujian dan perbaikan.
10. Deployment dan dokumentasi.

Daftar ini merupakan WBS tingkat ringkas. WBS formal memerlukan dekomposisi deliverable menjadi paket kerja yang terukur, kode WBS, pemilik, dan kriteria selesai.

### 3.2 Pembagian sumber daya

Gunakan pembagian PIC persis seperti Project Plan final. Informasi tim yang pernah digunakan dalam perencanaan:
- AI Full-Stack Developer.
- Data Science.
- Next-Gen AI.
- PIC per deliverable/komponen.

Jangan menambahkan nama atau memindahkan tanggung jawab tanpa merujuk Project Plan terbaru.

### 3.3 Jadwal dan teknik CPM/Gantt

Project Plan/timeline dapat menjadi bukti perencanaan waktu. Namun, CPM (Critical Path Method) baru dapat diklaim jika terdapat:
- daftar aktivitas,
- durasi tiap aktivitas,
- dependensi/precedence,
- perhitungan earliest start/finish dan latest start/finish,
- float/slack,
- identifikasi jalur kritis.

Jika dokumen proyek hanya memuat tanggal target atau timeline umum, tulis sebagai **penjadwalan proyek**, bukan perhitungan CPM. Diagram Gantt juga harus benar-benar tersedia untuk diklaim sebagai artefak Gantt.

### 3.4 Anggaran dan sumber daya

Sumber daya yang perlu dicatat:
- Sumber daya manusia: anggota dan PIC.
- Perangkat pengembangan: komputer, koneksi internet, dan perangkat uji.
- Perangkat lunak/platform: GitHub, Figma, layanan database/storage, hosting, dan layanan AI sesuai pemakaian aktual.
- Biaya: biaya layanan berbayar, domain, API, hosting, atau biaya operasional lain jika memang dikeluarkan.

Belum ada angka anggaran yang dapat dipastikan dari informasi yang tersedia. Masukkan nominal hanya berdasarkan catatan biaya atau bukti transaksi. Jika layanan menggunakan free tier, catat sebagai asumsi/ketergantungan kuota, bukan biaya nol permanen.

## 4. Risiko, Kualitas, dan Komunikasi

### 4.1 Risk register awal

| Risiko | Dampak | Mitigasi/Respons | Bukti yang perlu disimpan |
|---|---|---|---|
| Kualitas foto nota rendah | Ekstraksi tanggal/nominal keliru | Validasi hasil dan sediakan input/edit manual | Dataset uji, hasil OCR, catatan koreksi |
| Keterlambatan integrasi antarkomponen | Fitur tidak siap saat integrasi | Tetapkan kontrak API, PIC, dan jadwal integrasi | Issue, task, catatan integrasi |
| Koneksi/layanan cloud terganggu | Aplikasi atau fitur tidak dapat diakses | Error handling, prosedur pemulihan, dan evaluasi ketergantungan layanan | Log, catatan insiden, konfigurasi |
| Data transaksi tidak konsisten | Laporan tidak akurat | Validasi input, aturan data, dan pemeriksaan database | Data dictionary, test case |
| Perubahan kebutuhan | Pekerjaan bertambah dan jadwal bergeser | Catat permintaan, dampak, persetujuan, dan prioritas | Change log/issue |
| Kredensial terekspos | Akses tidak sah | Simpan secret di environment, batasi akses, rotasi jika terekspos | Konfigurasi aman dan prosedur secret |

Risiko di atas adalah daftar awal yang perlu disesuaikan dengan risk register aktual tim.

### 4.2 Manajemen kualitas

Kualitas proyek dapat diperiksa melalui:
- pengujian fungsi utama (login, CRUD transaksi, scan nota, laporan),
- pengujian validasi input dan otorisasi,
- pengujian integrasi frontend-backend-AI-database,
- pemeriksaan konsistensi data dan hasil ekstraksi,
- pengujian antarmuka pada perangkat yang ditargetkan,
- pencatatan bug, severity, PIC, dan status perbaikan.

Klaim “lulus uji” harus didukung test case dan hasil aktual.

### 4.3 Komunikasi stakeholder

Media/artefak komunikasi dapat berupa rapat, konsultasi, wawancara, notulen, issue tracker, pull request, dan dokumentasi keputusan. Catat minimal tanggal, pihak yang terlibat, topik, keputusan, PIC tindak lanjut, dan tenggat.

## 5. Pengendalian Perubahan, Pelaporan, dan Penutupan

### 5.1 Pengelolaan versi

Git dan GitHub digunakan untuk version control, pencatatan perubahan, dan kolaborasi. Branch dan alur merge perlu ditulis sesuai praktik yang benar-benar digunakan oleh tim pada repository. Riwayat commit dapat menunjukkan perubahan kode, tetapi tidak sendirinya membuktikan persetujuan perubahan dari pemilik kebutuhan.

### 5.2 Alur perubahan yang disarankan

1. Catat permintaan perubahan dan alasan.
2. Analisis dampak pada ruang lingkup, jadwal, kualitas, keamanan, dan sumber daya.
3. Tentukan prioritas dan pihak yang menyetujui.
4. Implementasikan perubahan pada branch kerja.
5. Lakukan review dan pengujian.
6. Gabungkan dan rilis sesuai prosedur.
7. Perbarui dokumentasi dan catatan perubahan.

Jika tim belum menjalankan alur persetujuan formal, tulis sebagai prosedur yang direkomendasikan.

### 5.3 Pelaporan progres

Laporan progres sebaiknya memuat:
- pekerjaan yang direncanakan dan diselesaikan,
- pekerjaan yang tertunda dan penyebabnya,
- status deliverable,
- risiko/isu terbuka,
- keputusan yang dibutuhkan,
- rencana periode berikutnya.

### 5.4 Penutupan proyek

Bukti penutupan yang dapat dilampirkan:
- daftar deliverable final,
- hasil pengujian dan validasi pengguna,
- dokumentasi teknis dan panduan pengguna,
- catatan isu yang belum selesai,
- tautan repository dan deployment,
- berita acara/persetujuan serah terima jika tersedia.

Jangan menyatakan proyek telah diserahterimakan secara formal tanpa bukti persetujuan dari pihak UMKM.

## 6. Bukti Repository dan Dokumen yang Perlu Ditautkan

Tautkan file aktual setelah memeriksa branch yang akan dinilai:
- Project Brief.
- Project Plan.
- Hasil interview dan use case.
- README root dan README tiap komponen.
- `ARCHITECTURE.md` dan `DESIGN.md`.
- Riwayat commit, branch, pull request/merge jika ada.
- Issue/task, notulen, dan catatan keputusan.
- Test report dan dokumentasi deployment.

## 7. Kesimpulan

Proyek SI Lapis Labu relevan dengan Manajemen Proyek Sistem Informasi melalui identifikasi kebutuhan, perencanaan, pembagian pekerjaan, pengembangan lintas komponen, kolaborasi Git, integrasi, pengujian, dan dokumentasi. Kekuatan bukti terletak pada Project Brief, Project Plan, hasil interview/use case, serta artefak pengembangan. Aspek CPM/Gantt formal, estimasi anggaran, change control formal, dan penutupan/serah terima hanya dapat diklaim apabila dokumen pendukungnya tersedia.
