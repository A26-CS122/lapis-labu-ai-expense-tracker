# Manajemen Proyek Sistem Informasi | Si Lapis Labu (Lapis Labu AI Expense Tracker)

## Ringkasan

Dokumen ini berisi dokumentasi manajemen proyek sistem informasi pada proyek capstone Si Lapis Labu, disusun untuk memenuhi konversi mata kuliah Manajemen Proyek Sistem Informasi. Isinya mencakup struktur organisasi tim, siklus hidup dan piagam proyek, ruang lingkup serta WBS, jadwal (Gantt dan jalur kritis CPM), simulasi estimasi biaya dan sumber daya, matriks risiko, komunikasi pemangku kepentingan, pengendalian perubahan, hingga daftar penutupan.

## 1. Konsep Proyek dan Peran Manajer

Proyek adalah pekerjaan sementara dengan tujuan, batas waktu, dan hasil tertentu. Manajemen proyek TI adalah merencanakan, menjalankan, dan mengendalikan pekerjaan tersebut agar hasilnya sesuai lingkup, waktu, biaya, dan mutu.

**Tugas manajer proyek (ketua tim):** menyusun rencana, membagi tugas, memantau kemajuan, mengelola risiko, menjadi penghubung dengan UMKM dan mentor, serta memutuskan usulan perubahan.

## 2. Organisasi dan Pendekatan Sistem

| Bagian | Anggota | Tanggung jawab |
|---|---|---|
| Full-Stack | Khairunisa Aprilia (Ketua Tim), Maifariza Aulia Dyas, Zahraturramadhani | Web, API, database, *deployment* |
| Data Science | Dinda Aulia Rizky, Grace Vies Angel | Data, analisis, dashboard |
| AI Engineer | Muhammad Fachri | Pembacaan nota dan klasifikasi |

| Unsur sistem | Di proyek ini |
|---|---|
| Masukan | Hasil wawancara, contoh nota, waktu dan keahlian tim |
| Proses | Desain, pengembangan, integrasi, pengujian |
| Keluaran | Aplikasi web, panduan, dokumen, slide presentasi, video |
| Umpan balik | Mentor dan UMKM |

## 3. Siklus Hidup dan Pemilihan Proyek

| Fase | Kegiatan |
|---|---|
| Inisiasi | Wawancara UMKM (14 Oktober 2026), use case |
| Perencanaan | Project Plan, desain Figma (`DESIGN.md`) |
| Pelaksanaan | Pengembangan bertahap per minggu |
| Pemantauan | Laporan kemajuan, mentoring, pengujian |
| Penutupan | Demo UMKM (18 Desember 2026), pengumpulan deliverables (20 Desember 2026) |

**Pemilihan proyek:** dari wawancara ada dua masalah, yaitu stok bahan baku dan pencatatan pengeluaran. Pencatatan pengeluaran dipilih karena diprioritaskan UMKM, sesuai keahlian tim, dan dapat dikerjakan dalam empat minggu.

## 4. Piagam Proyek

| Isian | Keterangan |
|---|---|
| Nama proyek | Peningkatan Efisiensi Pengelolaan Keuangan UMKM Melalui Digitalisasi Pencatatan Pengeluaran Operasional Berbasis AI: Studi Kasus Lapis Labu Samarinda |
| Latar belakang | Nota sering hilang dan pengeluaran lupa dicatat |
| Tujuan | Pengeluaran tercatat di satu tempat dan dapat dipantau Pemilik |
| Sponsor atau pengguna | Ibu Oktifani Puji Fitriani (Pemilik), Mba Tina (PIC) |
| Manajer proyek | Khairunisa Aprilia (`fs269b6x0887`) |
| Jadwal | 20 November sampai 20 Desember 2026 (Demo UMKM: 18 Desember 2026) |
| Keberhasilan | Pencatatan 60 detik (< 90 detik), akurasi 100% nota jelas (≥ 80%), penilaian UMKM ≥ 4 dari 5 |
| Batasan | 4 minggu pengerjaan utama, paket layanan gratis, prototipe |

**Integrasi:** bagian web, AI, dan data disatukan lewat REST API, database bersama, dan repositori GitHub (`A26-CS122/lapis-labu-ai-expense-tracker`).

## 5. Lingkup dan WBS

**Termasuk:** pindai nota, input manual, pengelolaan pengeluaran, laporan dan ekspor PDF, dashboard, pengingat, akun dan peran.
**Tidak termasuk:** stok bahan baku, laba rugi otomatis, integrasi kasir atau rekening, pencatatan penjualan, nota tulisan tangan.

```text
Si Lapis Labu
├── 1. Analisis     : wawancara, use case, data contoh
├── 2. Perancangan  : UI/UX, database, arsitektur
├── 3. Pengembangan : front-end, back-end, AI, data dan dashboard
├── 4. Integrasi    : API, deployment
├── 5. Pengujian    : fungsi, keamanan, uji UMKM
└── 6. Penutupan    : panduan, slide, video, Project Brief, demo
```

## 6. Jadwal (Gantt dan CPM)

Durasi per kegiatan adalah perkiraan yang disusun dari jadwal mingguan Project Plan dan Worksheet Capstone.

| Kode | Kegiatan | Hari | Pendahulu | Tanggal | *Slack* |
|---|---|---|---|---|---|
| A | Data contoh dan kategori | 5 | - | 20 sampai 24 Nov | 2 |
| B | Desain UI dan database | 7 | - | 20 sampai 26 Nov | 0 |
| C | Model AI dan klasifikasi | 7 | A | 25 Nov sampai 1 Des | 2 |
| D | Fitur inti web | 7 | B | 27 Nov sampai 3 Des | 0 |
| E | Integrasi dan *deployment* | 7 | C, D | 4 sampai 10 Des | 0 |
| F | Pengujian | 5 | E | 11 sampai 15 Des | 1 |
| G | Dokumentasi & Slide Final | 7 | E | 11 sampai 17 Des | 0 |
| H | Demo UMKM, Video & Penyerahan | 3 | F, G | 18 Des (Demo) – 20 Des (Deliverables) | 0 |

**Jalur kritis:** B → D → E → G → H. Keterlambatan pada jalur ini memundurkan penyelesaian proyek.

```mermaid
gantt
    title Jadwal Si Lapis Labu
    dateFormat YYYY-MM-DD
    axisFormat %d/%m
    A Data contoh       :a, 2026-11-20, 5d
    B Desain            :crit, b, 2026-11-20, 7d
    C Model AI          :c, after a, 7d
    D Fitur inti        :crit, d, after b, 7d
    E Integrasi         :crit, e, after d, 7d
    F Pengujian         :f, after e, 5d
    G Dokumentasi       :crit, g, after e, 7d
    H Demo & Penyerahan :crit, h, 2026-12-18, 3d
```

## 7. Estimasi Biaya dan Sumber Daya

**Asumsi simulasi:** 15 jam per orang per minggu dan nilai jasa Rp25.000 per jam. Angka ini bukan pengeluaran nyata.

| Komponen | Perhitungan | Biaya |
|---|---|---|
| Tenaga (nilai simulasi) | 6 orang × 4 minggu × 15 jam × Rp25.000 | Rp9.000.000 |
| *Hosting*, database, dashboard | Paket gratis (Vercel, Railway, Supabase, Streamlit Cloud) | Rp0 |
| API Google Gemini | Paket gratis (*free tier* Gemini API) | Rp0 |
| Internet dan transportasi | Ditanggung masing-masing anggota tim | Rp0 (tidak dibebankan ke UMKM) |

**Sumber daya:** 6 anggota, laptop dan HP, GitHub, Figma, Vercel, Railway, Supabase, Streamlit Cloud, serta contoh nota dari UMKM.

## 8. Risiko, Kualitas, dan Komunikasi

### 8.1 Risiko

Skala 1 (rendah) sampai 3 (tinggi). Nilai adalah penilaian tim (selaras dengan `docs/SECURITY.md` dan `docs/IT-GOVERNANCE.md`).

| Risiko | Peluang | Dampak | Skor | Penanganan |
|---|---|---|---|---|
| Pembacaan nota kurang akurat / lambat | 3 | 2 | 6 | Admin memeriksa & melengkapi harga/jumlah; input manual |
| Data asli terbatas | 3 | 2 | 6 | Data *dummy* yang ditandai pada kolom `sumber_data` |
| Integrasi terlambat | 2 | 3 | 6 | Dahulukan alur utama |
| Layanan AI terkena batas | 2 | 2 | 4 | Input manual |
| *Hosting* bermasalah | 2 | 3 | 6 | *Deploy* lebih awal; demo lokal |
| Anggota berhalangan | 2 | 2 | 4 | Alihkan tugas |
| UMKM sulit dihubungi | 2 | 2 | 4 | Jadwalkan lebih awal; demo daring |

### 8.2 Kualitas

Pengujian API (`backend/postman/`), uji alur utama di HP dan laptop, uji keamanan dasar (`docs/SECURITY.md`), dan uji coba pengguna.

### 8.3 Komunikasi pemangku kepentingan

| Pihak | Informasi | Kanal | Frekuensi |
|---|---|---|---|
| Tim | Kemajuan dan kendala | Grup tim / Discord | Rutin |
| Mentor | Kemajuan dan pertanyaan teknis | Mentoring (Leorca Aurino) | Sesuai jadwal (1 Des 2026) |
| UMKM | Kebutuhan dan demo | WhatsApp, Google Meet, kunjungan | Sesuai jadwal (Demo 18 Des 2026) |

## 9. Pengendalian Perubahan, Pelaporan, dan Penutupan

**Prosedur perubahan:** usulan, nilai dampak pada lingkup dan jadwal, keputusan ketua bersama tim, kerjakan, catat.

| No | Perubahan dari use case | Alasan | Dampak |
|---|---|---|---|
| 1 | Klasifikasi kategori dengan model terlatih (`LinearSVC`) | Kategori terisi otomatis; kebutuhan *learning path* AI | Perlu data latih dan REST API |
| 2 | Login dua peran (`Admin` dan `Owner`) | Membedakan hak akses | Tambahan fitur keamanan |
| 3 | Dashboard Streamlit, pencarian, ekspor PDF, akun, profil, tema | Memudahkan pemantauan | Pekerjaan web bertambah |
| 4 | Pengisian `satuan_harga` & `jumlah_barang` di form konfirmasi | Menjaga waktu OCR tetap cepat (60 detik, < 90 detik) | Validasi input pada form konfirmasi |

**Laporan status (17 Desember 2026)**

| Hasil kerja | Status |
|---|---|
| Aplikasi web dan REST API | Selesai & *live* di tautan produksi `README.md` |
| Slide presentasi | Selesai |
| Dokumentasi `docs/` & buku panduan | Selesai |
| Video presentasi | Dijadwalkan 18–19 Desember 2026 |
| Demo UMKM | Dijadwalkan 18 Desember 2026 |

**Daftar penutupan**
- [x] Aplikasi web, API, layanan AI, dan dashboard berjalan di produksi
- [x] Slide presentasi dan dokumentasi `docs/` selesai
- [ ] Demo UMKM (18 Desember 2026)
- [ ] Video presentasi (18–19 Desember 2026)
- [ ] Penyerahan akhir semua deliverables (20 Desember 2026)