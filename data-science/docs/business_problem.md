# Business Problem & Pertanyaan Analitik | Lapis Labu AI Expense Tracker

Dokumen ini merumuskan latar belakang permasalahan bisnis, pertanyaan analitik utama, serta target luaran yang menjadi acuan seluruh pengerjaan pada direktori **Data Science** (`data-analysis/`, `machine-learning/`, dan `streamlit-app/`) untuk operasional **UMKM Lapis Labu Samarinda**.

## Latar Belakang Masalah

UMKM Lapis Labu Samarinda belum memiliki sistem pencatatan dan pemantauan pengeluaran operasional yang terstruktur. Pencatatan belanja yang masih tersebar menyulitkan pemilik usaha dalam mengetahui porsi pengeluaran terbesar, memantau kenaikan harga bahan baku rutin, serta mendeteksi transaksi dengan nominal tidak wajar secara cepat.

## Pertanyaan Bisnis Utama

1. **Dominasi Kategori Pengeluaran:** Kategori pengeluaran operasional mana (`Bahan Baku`, `Kemasan`, `Operasional`, atau `Lainnya`) yang menyerap persentase dan total nominal rupiah tertinggi selama periode Agustus – November 2026?
2. **Pola Tren Mingguan & Harian:** Bagaimana fluktuasi total pengeluaran operasional Lapis Labu dari minggu ke minggu, dan hari apa dalam seminggu yang mencatat rata-rata nominal pengeluaran tertinggi?
3. **Stabilitas Harga Bahan Baku Rutin:** Bahan baku utama apa saja yang paling sering dibeli dan bagaimana konsistensi harga satuannya dari waktu ke waktu?
4. **Deteksi Anomali Pengeluaran:** Transaksi mana saja yang memiliki lonjakan nominal ekstrem dibandingkan pola historis sehingga perlu ditinjau oleh pemilik usaha?

## Metrik & Tujuan Analitik

- **Identifikasi Struktur Biaya:** Memetakan proporsi pengeluaran antar kategori untuk efisiensi pengadaan stok (hasil analisis menunjukkan `Bahan Baku` mendominasi sebesar **67%** atau **Rp 227.067.770**).
- **Pemetaan Pola Waktu Belanja:** Menentukan siklus mingguan dan hari puncak belanja (hasil analisis menunjukkan rata-rata pengeluaran tertinggi terjadi pada hari **Jumat** sebesar **Rp 443.696** per item transaksi) untuk perencanaan arus kas.
- **Sistem Peringatan Dini (*Early Warning*):** Membangun aturan deteksi kenaikan harga item rutin (**>10%**) dan penandaan otomatis pada transaksi dengan nominal sangat tinggi di dashboard.

## Handover ke Modul Terkait

1. **Data Analysis (`../data-analysis/`):** Acuan penyusunan eksplorasi data (EDA) dan visualisasi pada notebook.
2. **Machine Learning (`../machine-learning/`):** Dasar perumusan fitur pemantauan harga rutin, deteksi anomali, dan model prediksi pengeluaran.
3. **Streamlit Dashboard (`../streamlit-app/`):** Acuan penyusunan kartu KPI, grafik tren waktu, pantauan harga bahan baku, dan panel deteksi anomali.
