# Data Analysis — Sistem Manajemen Pengeluaran UMKM Lapis Labu Samarinda

Repositori ini berisi seluruh alur kerja, dokumentasi, *notebook* eksplorasi, serta dataset mentah dan bersih untuk analisis pengeluaran operasional **UMKM Lapis Labu Samarinda** (periode Agustus – November 2026)[cite: 1, 5].

---

## Bisnis

### Masalah yang Diangkat
UMKM kuliner seperti Lapis Labu Samarinda (dikelola oleh Ibu Oktifani dan Mba Tina) menghadapi beberapa kendala operasional dalam pencatatan keuangan[cite: 2, 8]:
* **Pencatatan Manual & Tidak Terstruktur:** Nota belanja harian rentan mengalami *human error* (salah ketik nominal/typo) atau format penulisan yang tidak seragam[cite: 3, 5, 8].
* **Sulit Memantau Arus Kas & Dominasi Biaya:** Pemilik kesulitan mengetahui pos pengeluaran mana (bahan baku, kemasan, atau operasional) yang paling menyedot anggaran secara *real-time*[cite: 2, 5, 6].
* **Kenaikan Harga Bahan Baku Tidak Terdeteksi (Inflasi Diam-Diam):** Fluktuasi kenaikan harga bahan utama (seperti telur, tepung, dan gula) sering baru disadari di akhir bulan setelah *profit margin* tergerus[cite: 5, 8].

### Peran Data
Data berperan sebagai fondasi pengambilan keputusan bisnis dan kecerdasan sistem aplikasi Lapis Labu[cite: 2, 6, 7]:
* **Transparansi Keuangan (Visual Analytics):** Mengubah tumpukan nota harian menjadi grafik rekapitulasi pengeluaran harian, mingguan, dan bulanan pada dasbor[cite: 2, 3, 6].
* **Pencegahan Kesalahan Input (Anomaly Detection):** Menjadi acuan batas wajar nominal transaksi untuk mendeteksi potensi *typo* sebelum data merusak laporan kas[cite: 5, 7, 8].
* **Peringatan Dini Inflasi (Price Trend Tracking):** Melacak pergerakan harga satuan bahan baku dari waktu ke waktu agar pemilik dapat segera mengevaluasi HPP (Harga Pokok Penjualan) atau mencari *supplier* alternatif[cite: 5, 8, 9].
* **Bahan Baku Model AI/ML:** Menyediakan dataset terstandarisasi untuk fitur cerdas yang dikembangkan tim *Machine Learning* dan *Gen AI*[cite: 3].

### Pertanyaan Bisnis yang Dijawab dari Data
1. **Komposisi Pengeluaran:** Kategori pengeluaran operasional mana (*Bahan Baku*, *Kemasan*, *Operasional*, atau *Lainnya*) yang memiliki persentase dan total nominal rupiah tertinggi selama periode Agustus – November 2026[cite: 5]?
2. **Tren Waktu & Hari Terboros:** Bagaimana perubahan total pengeluaran operasional Lapis Labu tiap minggu, dan hari apa dalam seminggu yang mencatat rata-rata nominal pengeluaran tertinggi selama periode tersebut[cite: 5]?
3. **Deteksi Kesalahan Input / Anomali:** Bagaimana cara mengidentifikasi otomatis transaksi operasional yang terindikasi sebagai kesalahan input (*typo*/anomali) agar laporan kas tetap akurat[cite: 5]?
4. **Tren Inflasi Bahan Baku:** Bagaimana tren pergerakan harga satuan bahan baku utama selama periode Agustus – November 2026, dan bahan baku apa yang mengalami kenaikan harga paling signifikan sehingga berpotensi menurunkan *profit margin*[cite: 5]?

---

## Sumber Data

Dataset mentah tersimpan di `data/raw/dataset_UMKM_Lapis_Labu.csv` yang menggabungkan data riil UMKM dan data simulasi dengan penanda label sumber data (`sumber_data`) yang jelas[cite: 1, 2]:

### Data Primer UMKM
* **Asal Data:** Diperoleh langsung dari pihak UMKM Lapis Labu Samarinda berupa contoh nota belanja operasional riil[cite: 2].
* **Cakupan & Privasi:** Mencakup struktur item belanja riil di lapangan tanpa menyertakan informasi sensitif atau identitas pribadi pelanggan/pemasok[cite: 2].

### Data Dummy
* **Alasan Pembuatan:** Karena data riil historis dari UMKM masih terbatas (baru berupa sampel nota awal), tim menyusun data sintetis/dummy untuk memenuhi kebutuhan analisis rentang waktu Agustus – November 2026[cite: 2, 5].
* **Karakteristik:** Dibuat secara realistis menyesuaikan ekosistem produksi Lapis Labu Samarinda (meliputi belanja labu, telur ayam, tepung terigu, gula, minyak goreng, kemasan *snack box*/hampers, serta biaya gas/listrik operasional) dan diberi label khusus agar dapat dibedakan dari data primer[cite: 2, 8, 9].

---

## Pipeline Data Wrangling

Seluruh proses pembersihan dan eksplorasi data terdokumentasi di dalam *notebook* `notebook/Proyek_Analisis_Data_UMKM_Lapis_Labu_Samarinda.ipynb` dan laporannya pada `docs/eda_report.md`. Tahapan *wrangling* yang dilakukan meliputi:

1. **Penyeragaman Schema & Format Kolom:** Menyelaraskan nama dan struktur kolom sesuai kesepakatan tim (*Data Analyst*, *ML*, *Gen AI*, dan *Full-Stack*)[cite: 2].
2. **Standardisasi Format Tanggal:** Mengubah variasi penulisan tanggal nota menjadi format tanggal standar (`YYYY-MM-DD`) agar dapat diagregasi secara harian dan mingguan[cite: 2, 3].
3. **Pembersihan Nominal Rupiah:** Menghapus simbol mata uang (`Rp`), pemisah ribuan (titik/koma), dan spasi berlebih sehingga kolom harga satuan dan total nominal bertipe numerik murni[cite: 3].
4. **Penanganan Duplikat & Missing Values:** Mendeteksi dan menghapus pencatatan ganda serta mengisi atau memvalidasi nilai kosong secara logis (misalnya menghitung ulang `subtotal = satuan_harga * jumlah_barang`)[cite: 3, 11].
5. **Validasi Outlier & Anomali:** Memeriksa nilai ekstrem menggunakan metode statistik (*Z-Score* / batas kewajaran harga) untuk memisahkan transaksi wajar dengan potensi salah ketik (*typo*)[cite: 3, 5, 7].
6. **Ekspor Dataset Bersih:** Menyimpan hasil akhir ke `data/processed/dataset_bersih_UMKM_Lapis_Labu.csv`[cite: 1, 3].

---

## Data Dictionary

Kamus data lengkap tersedia di `docs/data_dictionary.md` (serta file referensi `Data Dictionary Lapis Labu Fix.xlsx`) untuk menyamakan pemahaman antar-tim mengenai struktur database aplikasi (`pengeluaran`, `detail_pengeluaran`, `produk`, `kategori_barang`, dan `user`)[cite: 1, 2, 11, 12].

Ringkasan kolom utama pada dataset analisis:

| Nama Kolom | Tipe Data | Deskripsi | Contoh Nilai | Aturan / Validasi |
| :--- | :--- | :--- | :--- | :--- |
| `id_pengeluaran` | String / Integer | ID unik setiap transaksi nota belanja | `TRX-001` | Tidak boleh kosong (Primary Key) |
| `tanggal_nota` | Date | Tanggal terjadinya transaksi pada nota | `2026-11-13` | Format seragam `YYYY-MM-DD` |
| `nama_toko` | String | Nama toko atau pemasok tempat belanja | `Toko Bahan Kue Samarinda` | Teks terstandarisasi |
| `kategori` | String | Kategori pos pengeluaran operasional | `Bahan Baku` | Nilai valid: `Bahan Baku`, `Kemasan`, `Operasional`, `Lainnya` |
| `nama_barang` | String | Nama spesifik bahan atau barang yang dibeli | `Telur Ayam` | Teks bersih (huruf kapital standar) |
| `satuan_harga` | Float / Integer | Harga beli per satu satuan barang (Rupiah) | `32000` | Angka numerik positif (`> 0`) |
| `jumlah_barang` | Float / Integer | Kuantitas barang yang dibeli | `5` | Angka numerik positif (`> 0`) |
| `subtotal` | Float / Integer | Total harga per item (`satuan_harga * jumlah_barang`) | `160000` | Angka numerik positif (`> 0`) |
| `sumber_data` | String | Penanda asal usul baris data | `UMKM_Primer` / `Dummy` | Wajib terisi untuk transparansi data |[cite: 2, 5, 6, 9, 11]

---

## Handover GenAI & ML

Dataset bersih (`data/processed/dataset_bersih_UMKM_Lapis_Labu.csv`) diserahkan kepada tim **Machine Learning** dan **Gen AI** sebagai sumber data utama yang telah tervalidasi bebas dari *noise* format dan duplikasi[cite: 1, 3]:

### 1. Kebutuhan Tim Machine Learning (ML)
* **Deteksi Anomali Real-time (Z-Score):** Menggunakan data historis kolom `subtotal` dan `kategori` yang sudah bersih untuk menghitung *Mean* dan *Standar Deviasi* ($\text{Ambang Batas} = \text{Mean} + 2 \times \text{SD}$). Model ini digunakan sebagai validasi *pop-up* peringatan saat kasir menekan tombol simpan pada input manual maupun hasil pindai nota[cite: 7, 8].
* **Prediksi & Radar Inflasi Bahan Baku (Linear Regression):** Menggunakan deret waktu (`tanggal_nota`) dan `satuan_harga` per `nama_barang` untuk memproyeksikan tren kenaikan harga bahan utama (misalnya lonjakan harga telur >10% dalam 30 hari) agar sistem dapat memicu peringatan evaluasi HPP[cite: 8, 9].
* **Pencegahan Data Leakage:** Pembagian data latih dan uji (*train/test split*) disusun berbasis urutan waktu (*time-based split*) menggunakan fitur turunan waktu (hari, minggu, bulan)[cite: 3].

### 2. Kebutuhan Tim Gen AI
* **Konteks Rekomendasi Cerdas:** Hasil agregasi kategori tertinggi dan tren kenaikan harga dari dataset bersih menjadi konteks (*prompt context*) bagi Gen AI untuk menghasilkan narasi rekomendasi bisnis yang ramah dan mudah dipahami pemilik UMKM pada kotak modul **Rekomendasi** di halaman Beranda[cite: 3, 4, 7, 8].
* **Standarisasi Input OCR / Pindai Nota:** Daftar `nama_barang` dan `kategori` bersih dari kamus data menjadi acuan pemetaan otomatis (*entity mapping*) saat fitur Gen AI/OCR membaca struk belanja fisik[cite: 3, 8, 11].

---

## Ringkasan

Peran **Data Analyst** dalam proyek Lapis Labu Samarinda mencakup siklus *end-to-end* pengolahan data untuk mendukung sistem pencatatan pengeluaran UMKM[cite: 2, 3, 4]:

1. **Perumusan Masalah & Kesepakatan Data:** Menetapkan 4 pertanyaan bisnis utama bersama pemilik UMKM serta menyepakati skema tabel bersama tim ML, Gen AI, dan Full-Stack[cite: 2, 5].
2. **Akuisisi & Pelabelan Data:** Mengumpulkan nota riil UMKM dan membangun data simulasi (*dummy*) periode Agustus – November 2026 dengan pelabelan sumber yang transparan[cite: 2, 5].
3. **Data Wrangling & Dokumentasi:** Membersihkan data mentah hingga siap pakai (`dataset_bersih_UMKM_Lapis_Labu.csv`) serta menyusun `data_dictionary.md` dan `eda_report.md`[cite: 1, 2, 3].
4. **Exploratory Data Analysis (EDA) & Prototyping:** Menganalisis komposisi biaya, pola belanja mingguan/harian, deteksi anomali, dan tren inflasi bahan baku untuk diintegrasikan ke dasbor interaktif dan aplikasi utama Lapis Labu[cite: 3, 5, 6, 7, 8].