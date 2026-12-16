# Manajemen Proyek Sistem Informasi | Si Lapis Labu (Lapis Labu AI Expense Tracker)

## 1. Konsep Proyek dan Peran Manajer

Proyek adalah pekerjaan sementara dengan tujuan, batas waktu, dan hasil tertentu. Manajemen proyek TI adalah merencanakan, menjalankan, dan mengendalikan pekerjaan tersebut agar hasilnya sesuai lingkup, waktu, biaya, dan mutu.

**Tugas manajer proyek (ketua tim):** menyusun rencana, membagi tugas, memantau kemajuan, mengelola risiko, menjadi penghubung dengan UMKM dan mentor, serta memutuskan usulan perubahan.

## 2. Organisasi dan Pendekatan Sistem

| Bagian | Anggota | Tanggung jawab |
|---|---|---|
| Full-Stack | Khairunisa, Maifariza, Zahraturramadhani | Web, API, database, *deployment* |
| Data Science | Dinda, Grace | Data, analisis, dashboard |
| AI Engineer | Fachri | Pembacaan nota dan klasifikasi |

| Unsur sistem | Di proyek ini |
|---|---|
| Masukan | Hasil wawancara, contoh nota, waktu dan keahlian tim |
| Proses | Desain, pengembangan, integrasi, pengujian |
| Keluaran | Aplikasi web, panduan, dokumen, video |
| Umpan balik | Mentor dan UMKM |

## 3. Siklus Hidup dan Pemilihan Proyek

| Fase | Kegiatan |
|---|---|
| Inisiasi | Wawancara UMKM (14 Oktober 2026), use case |
| Perencanaan | Project Plan, desain |
| Pelaksanaan | Pengembangan bertahap per minggu |
| Pemantauan | Laporan kemajuan, mentoring, pengujian |
| Penutupan | Demo, serah terima, evaluasi |

**Pemilihan proyek:** dari wawancara ada dua masalah, yaitu stok bahan baku dan pencatatan pengeluaran. Pencatatan pengeluaran dipilih karena diprioritaskan UMKM, sesuai keahlian tim, dan dapat dikerjakan dalam empat minggu.

## 4. Piagam Proyek

| Isian | Keterangan |
|---|---|
| Nama proyek | Peningkatan Efisiensi Pengelolaan Keuangan UMKM Melalui Digitalisasi Pencatatan Pengeluaran Operasional Berbasis AI |
| Latar belakang | Nota sering hilang dan pengeluaran lupa dicatat |
| Tujuan | Pengeluaran tercatat di satu tempat dan dapat dipantau Pemilik |
| Sponsor atau pengguna | Ibu Oktifani (Pemilik), Mba Tina (PIC) |
| Manajer proyek | [nama ketua tim] |
| Jadwal | 20 November sampai 17 Desember 2026 |
| Keberhasilan | Pencatatan < 90 detik, ketepatan baca nota ≥ 80%, penilaian UMKM ≥ 4 dari 5 |
| Batasan | 4 minggu, paket layanan gratis, prototipe |

**Integrasi:** bagian web, AI, dan data disatukan lewat REST API, database bersama, dan repositori GitHub.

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
└── 6. Penutupan    : panduan, video, Project Brief, presentasi
```

## 6. Jadwal (Gantt dan CPM)

Durasi per kegiatan adalah perkiraan yang disusun dari jadwal mingguan Project Plan.

| Kode | Kegiatan | Hari | Pendahulu | Tanggal | *Slack* |
|---|---|---|---|---|---|
| A | Data contoh dan kategori | 5 | - | 20 sampai 24 Nov | 2 |
| B | Desain UI dan database | 7 | - | 20 sampai 26 Nov | 0 |
| C | Model AI dan klasifikasi | 7 | A | 25 Nov sampai 1 Des | 2 |
| D | Fitur inti web | 7 | B | 27 Nov sampai 3 Des | 0 |
| E | Integrasi dan *deployment* | 7 | C, D | 4 sampai 10 Des | 0 |
| F | Pengujian | 4 | E | 11 sampai 14 Des | 1 |
| G | Dokumentasi | 5 | E | 11 sampai 15 Des | 0 |
| H | Demo dan penyerahan | 2 | F, G | 16 sampai 17 Des | 0 |

**Jalur kritis:** B → D → E → G → H = 28 hari. Keterlambatan pada jalur ini memundurkan proyek.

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
    F Pengujian         :f, after e, 4d
    G Dokumentasi       :crit, g, after e, 5d
    H Demo              :crit, h, after g, 2d
```

## 7. Estimasi Biaya dan Sumber Daya

**Asumsi simulasi:** 15 jam per orang per minggu dan nilai jasa Rp25.000 per jam. Angka ini bukan pengeluaran nyata.

| Komponen | Perhitungan | Biaya |
|---|---|---|
| Tenaga (nilai simulasi) | 6 orang × 4 minggu × 15 jam × Rp25.000 | Rp9.000.000 |
| *Hosting*, database, dashboard | Paket gratis | Rp0 |
| API Google Gemini | [isi: gratis atau berbayar] | [isi] |
| Internet dan transportasi | [isi] | [isi] |

**Sumber daya:** 6 anggota, laptop dan HP, GitHub, Figma, Vercel, Railway, Supabase, Streamlit Cloud, serta contoh nota dari UMKM.

## 8. Risiko, Kualitas, dan Komunikasi

### 8.1 Risiko

Skala 1 (rendah) sampai 3 (tinggi). Nilai adalah penilaian tim.

| Risiko | Peluang | Dampak | Skor | Penanganan |
|---|---|---|---|---|
| Pembacaan nota kurang akurat | 3 | 2 | 6 | Admin memeriksa; input manual |
| Data asli terbatas | 3 | 2 | 6 | Data *dummy* yang ditandai |
| Integrasi terlambat | 2 | 3 | 6 | Dahulukan alur utama |
| Layanan AI terkena batas | 2 | 2 | 4 | Input manual |
| *Hosting* bermasalah | 2 | 3 | 6 | *Deploy* lebih awal; demo lokal |
| Anggota berhalangan | 2 | 2 | 4 | Alihkan tugas |
| UMKM sulit dihubungi | 2 | 2 | 4 | Jadwalkan lebih awal; demo daring |

### 8.2 Kualitas

Pengujian API, uji alur utama di HP dan laptop, uji keamanan dasar, dan uji coba oleh UMKM.

### 8.3 Komunikasi pemangku kepentingan

| Pihak | Informasi | Kanal | Frekuensi |
|---|---|---|---|
| Tim | Kemajuan dan kendala | Grup tim | Rutin |
| Mentor | Kemajuan dan pertanyaan teknis | Mentoring | Mingguan (Selasa) |
| UMKM | Kebutuhan dan demo | WhatsApp, Google Meet, kunjungan | Mingguan atau sesuai jadwal |

## 9. Pengendalian Perubahan, Pelaporan, dan Penutupan

**Prosedur perubahan:** usulan, nilai dampak pada lingkup dan jadwal, keputusan ketua bersama tim, kerjakan, catat.

| No | Perubahan dari use case | Alasan | Dampak |
|---|---|---|---|
| 1 | Klasifikasi kategori dengan model terlatih | Kategori terisi otomatis; kebutuhan *learning path* AI | Perlu data latih dan REST API |
| 2 | Login dua peran | Membedakan hak akses | Tambahan fitur keamanan |
| 3 | Dashboard, pencarian, ekspor PDF, akun, profil, tema | Memudahkan pemantauan | Pekerjaan web bertambah |

Ketiganya sudah tercatat di Project Plan.

**Laporan status (16 Desember 2026)**

| Hasil kerja | Status |
|---|---|
| Aplikasi web dan REST API | Tautan produksi tercantum di README; uji akhir [isi] |
| Project Brief, presentasi, buku panduan | Sedang dikerjakan |
| Video | [isi] |
| Demo dan umpan balik UMKM | [isi] |

**Daftar penutupan**
- [ ] Semua hasil kerja diserahkan
- [ ] Demo dan formulir umpan balik UMKM selesai
- [ ] Akun dan akses diserahkan, password demo diganti
- [ ] Repositori dirapikan
- [ ] Pelajaran yang didapat dicatat: [isi]
- [ ] Keputusan kelanjutan dengan UMKM: [isi]
