# Data Analysis | Lapis Labu AI Expense Tracker

## Deskripsi Pengerjaan

Proyek ini berfokus pada pengolahan, pembersihan, dan analisis eksploratif data transaksi pengeluaran operasional **UMKM Lapis Labu Samarinda** selama periode **Agustus – November 2026** (`1.000` baris transaksi). Hasil akhir modul ini berupa *dataset* bersih yang tervalidasi untuk menjawab pertanyaan bisnis sekaligus siap digunakan pada tahap pemodelan *Machine Learning*, integrasi *Generative AI*, *seeding* database, dan visualisasi *dashboard* Streamlit.

## Sumber & Struktur Data

1. **Data Primer UMKM:** Catatan transaksi dan nota pembelian riil dari operasional harian UMKM Lapis Labu Samarinda (diprioritaskan sebagai basis karakteristik data).
2. **Data Dummy / Terskenario:** Data pelengkap terstruktur yang disusun berdasarkan [Data Dictionary](../docs/data_dictionary.md) dan diberi label jelas pada kolom `sumber_data` untuk memperkaya variasi pola transaksi.
3. **Dataset Gabungan Mentah:** `data/raw/dataset_UMKM_Lapis_Labu.csv` (`1.000` baris × `18` kolom awal sebelum *feature engineering*).
4. **Dataset Bersih:** `data/processed/dataset_bersih_UMKM_Lapis_Labu.csv` (`1.000` baris × `24` kolom setelah *feature engineering*).

## Pertanyaan Bisnis & Ringkasan Insight

### Pertanyaan Bisnis

1. Kategori pengeluaran operasional mana (`Bahan Baku`, `Kemasan`, `Operasional`, atau `Lainnya`) yang memiliki persentase dan total nominal rupiah tertinggi selama periode Agustus – November 2026?
2. Bagaimana perubahan total pengeluaran operasional tiap minggu, dan hari apa dalam seminggu yang mencatat rata-rata nominal pengeluaran tertinggi?

### Insight Utama Hasil Analisis

- **Dominasi Bahan Baku:** `Bahan Baku` menjadi pos terbesar dengan total **Rp 227.067.770 (67%)** dari 600 baris item, diikuti `Kemasan` **Rp 62.196.500 (18%)**, `Operasional` **Rp 32.696.000 (10%)**, dan `Lainnya` **Rp 18.260.000 (5%)**.
- **Fluktuasi Mingguan:** Puncak pengeluaran terjadi pada Minggu ke-47 sebesar **Rp 30.653.070** (+37% dari minggu sebelumnya), dengan lonjakan persentase tertinggi pada Minggu ke-40 (+149%).
- **Hari Pengeluaran Tertinggi:** Hari **Jumat** mencatat rata-rata pengeluaran tertinggi sebesar **Rp 443.696** per item transaksi, disusul **Sabtu** (Rp 375.261) dan **Kamis** (Rp 349.294).
- **Karakteristik Distribusi & Korelasi:** Sebaran nominal bersifat miring ke kanan (*right-skewed*) akibat transaksi grosir berskala besar, dengan lonjakan biaya lebih dipengaruhi oleh harga satuan ($r = 0.55$) dibanding kuantitas barang ($r = 0.03$).

## Dokumentasi Alur Kerja Notebook

Seluruh proses pengolahan data terdokumentasi di dalam `notebook/Proyek_Analisis_Data_UMKM_Lapis_Labu_Samarinda.ipynb`:

1. **Data Wrangling & Assessing:** Memuat `dataset_UMKM_Lapis_Labu.csv` (`1.000` baris × `18` kolom), memverifikasi kelengkapan data (0 *missing values* dan 0 duplikat), serta memeriksa format tipe data.
2. **Data Cleaning & Feature Engineering:** Mengonversi `tanggal_nota` ke `datetime64[ns]`, menambahkan 6 fitur waktu (`bulan`, `minggu_ke`, `nama_hari` terurut Senin–Minggu, `minggu_ke_bulan_ini`, `label_bulan`, dan `label_mingguan`) menjadi **24 kolom**, lalu mengekspor `dataset_bersih_UMKM_Lapis_Labu.csv`.
3. **Exploratory Data Analysis (EDA):** Menyusun statistik deskriptif, matriks korelasi numerik menggunakan `subtotal` per item, serta tabel agregasi kategori, tren mingguan, dan pola harian.

## Visualisasi Utama

1. **Perbandingan Proporsi & Nominal Kategori:** *Horizontal Bar Chart* yang menunjukkan dominasi `Bahan Baku` (67%) terhadap kategori lainnya.
2. **Tren Pergerakan Mingguan & Distribusi Harian:** Grafik tren mingguan (Minggu ke-31 s/d ke-49) dan perbandingan rata-rata pengeluaran dari Senin hingga Minggu.
3. **Heatmap Korelasi Numerik:** Matriks korelasi untuk memetakan hubungan antarvariabel harga, kuantitas, dan dimensi waktu.

## Implementasi ke Dashboard Streamlit

Hasil analisis data diterapkan langsung ke dalam komponen aplikasi Streamlit **Beranda · Lapis Labu Samarinda**:

- **Dominasi Bahan Baku & Korelasi Harga Satuan:** Diterjemahkan menjadi kartu KPI kategori teratas (`Top: Bahan Baku`), banner **Pantauan Harga Aktif** (memantau kenaikan >10% pada 25 item rutin), serta 4 kartu pemantau harga bahan baku utama (*Tepung Terigu*, *Telur Ayam*, *Gula Pasir*, *Labu Kuning*).
- **Feature Engineering Waktu (`minggu_ke` & `nama_hari`):** Menjadi sumbu utama pada grafik **Tren Mingguan** dan **Rata-rata Harian Sen–Min** yang menyoroti hari Jumat sebagai rata-rata pengeluaran tertinggi.
- **Distribusi Data Right-Skewed:** Menjadi dasar fitur **Sistem Peringatan Dini (Deteksi Anomali)** untuk menandai transaksi dengan nominal sangat tinggi agar ditinjau pemilik usaha.
- **Seeding Database Aktif:** Dataset bersih (`1.000` baris) digunakan sebagai data awal (*baseline*) pada database PostgreSQL Supabase yang terus diperbarui secara *real-time*.

## Checklist Implementasi Data Analysis

| # | Item | Status | Bukti |
|---|---|---|---|
| 1 | Identifikasi masalah UMKM & peran data bersama tim | ✅ | `../docs/business_problem.md` |
| 2 | Rumusan pertanyaan bisnis yang terjawab lewat analisis data | ✅ | `../docs/business_problem.md` & notebook EDA |
| 3 | Seluruh tahapan *data wrangling* | ✅ | *Gathering*, *Assessing*, *Cleaning*, dan *Feature Engineering* di notebook EDA |
| 4 | Pengolahan, analisis data, serta penjelasan proses & hasil | ✅ | Statistik deskriptif, agregasi kategori/mingguan/harian, dan korelasi di notebook EDA |
| 5 | Penyajian temuan & rekomendasi yang relevan untuk tim | ✅ | Visualisasi & bagian *Conclusion & Recommendation* di notebook EDA |
| 6 | Penyediaan dataset bersih & panduan penggunaan untuk tim lain | ✅ | `data/processed/dataset_bersih_UMKM_Lapis_Labu.csv` (`24` kolom), `../docs/data_dictionary.md`, `../docs/kesepakatan_data.md` |
| 7 | Pemeriksaan ketepatan data sebelum dipakai di solusi akhir | ✅ | Validasi 0 *missing values*, 0 duplikat, konsistensi `subtotal`, dan sinkronisasi angka ke dashboard |

## Handover ke Tim Lanjutan

- **Output Utama:** `data/processed/dataset_bersih_UMKM_Lapis_Labu.csv` (`1.000` baris × `24` kolom tervalidasi).
- **Alokasi Penggunaan:**
  1. **Machine Learning (ML):** Basis pelatihan model prediksi dan kalibrasi ambang batas deteksi anomali.
  2. **Generative AI (Gen AI):** Kamus acuan nama barang & kategori baku untuk pemetaan hasil OCR struk.
  3. **Database Deployment & Seed Data:** Data *baseline* operasional di PostgreSQL Supabase untuk back-end dan dashboard Streamlit.
