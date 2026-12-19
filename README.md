# Data Science | Lapis Labu AI Expense Tracker

## Deskripsi Pengerjaan

Direktori `data-science/` berisi seluruh alur kerja analitik data, pemodelan *Machine Learning*, dan dasbor visualisasi untuk operasional **UMKM Lapis Labu Samarinda**. Hasil dari modul ini menjadi sumber analitik dan dasbor yang terhubung langsung ke database PostgreSQL Supabase (`DATABASE_URL`) dan disematkan pada aplikasi web Si Lapis Labu (komponen `StreamlitBeranda` untuk peran `Owner`), serta dapat diakses langsung di [Dashboard Streamlit Lapis Labu](https://dashboard-lapislabu.streamlit.app/).

Yang dikerjakan tim Data Science:

- **Analisis data eksploratif (EDA) & pembersihan data:** merumuskan masalah UMKM dan pertanyaan bisnis, mengolah 1.000 baris transaksi periode Agustus – November 2026 menjadi dataset bersih tervalidasi (`1.000` baris × `24` kolom) tanpa *missing values* maupun duplikat.
- **Rekayasa fitur waktu & kesepakatan data:** menyusun *data dictionary* dan kesepakatan skema lintas tim (termasuk pelabelan `sumber_data` untuk data primer `primer umkm` dan `dummy`), serta membentuk 6 kolom turunan waktu (`bulan`, `minggu_ke`, `nama_hari`, `minggu_ke_bulan_ini`, `label_bulan`, `label_mingguan`).
- **Deteksi anomali & pantauan stabilitas harga:** merancang sistem peringatan dini berbasis *Z-Score* ($\text{Mean} + 2 \times \text{SD}$) untuk transaksi bernominal ekstrem serta pemantauan kenaikan harga >10% pada 25 item rutin.
- **Pemodelan prediksi pengeluaran:** menyiapkan pembagian data *train/test* tanpa kebocoran data, melatih dan membandingkan `Linear Regression` (baseline) vs `Random Forest Regressor` dengan metrik `MAE`, `RMSE`, dan `R²`, serta menyimpan model terpilih ke `.joblib`.
- **Dashboard interaktif Streamlit:** membangun `dashboard.py` yang terhubung langsung ke database PostgreSQL Supabase via `DATABASE_URL` (`psycopg2-binary`) dengan *auto-refresh* setiap 5 detik, KPI pengeluaran, grafik tren mingguan & harian, pantauan harga bahan baku utama, panel deteksi anomali, serta integrasi penuh ke Front-End React.

| Modul | Folder | Fokus Utama |
|---|---|---|
| Data Analysis | `data-analysis/` | Pembersihan data (*data wrangling*), *feature engineering*, EDA, dan visualisasi |
| Machine Learning | `machine-learning/` | Deteksi anomali, pantauan inflasi harga item, pelatihan & evaluasi model `.joblib` |
| Streamlit App | `streamlit-app/` | Dashboard analitik real-time terhubung ke database Supabase ([Live App](https://dashboard-lapislabu.streamlit.app/)) |
| Dokumentasi | `docs/` | Rumusan masalah bisnis, *data dictionary*, dan kesepakatan skema lintas tim |

## Struktur Proyek Data Science

```text
data-science/
├── README.md
├── docs/
│   ├── business_problem.md
│   ├── data_dictionary.md
│   └── kesepakatan_data.md
├── data-analysis/
│   ├── README.md
│   ├── data/
│   │   ├── raw/dataset_UMKM_Lapis_Labu.csv
│   │   └── processed/dataset_bersih_UMKM_Lapis_Labu.csv
│   └── notebook/
│       └── Proyek_Analisis_Data_UMKM_Lapis_Labu_Samarinda.ipynb
├── machine-learning/
│   ├── README.md
│   ├── data/
│   │   └── dataset_bersih_UMKM_Lapis_Labu.csv
│   ├── models/
│   │   └── model_prediksi_pengeluaran_lapis_labu.joblib
│   └── notebooks/
│       └── Proyek_Machine_Learning_UMKM_Lapis_Labu_Samarinda.ipynb
└── streamlit-app/
    ├── README.md
    ├── dashboard.py
    ├── requirements.txt
    └── .streamlit/config.toml
```

### Ringkasan Folder

| Lokasi | Isi |
|---|---|
| `docs/` | Dokumen acuan lintas tim: rumusan masalah (`business_problem.md`), kamus data 24 kolom (`data_dictionary.md`), dan standar skema (`kesepakatan_data.md`). |
| `data-analysis/` | Notebook EDA, dataset mentah (`18` kolom), dan dataset bersih (`24` kolom) yang dipakai untuk *seeding* database serta pelatihan ML. |
| `machine-learning/` | Notebook pemodelan ML, salinan dataset bersih, dan artefak model `model_prediksi_pengeluaran_lapis_labu.joblib`. |
| `streamlit-app/` | Aplikasi dashboard `dashboard.py`, daftar dependensi Python (`requirements.txt`), dan konfigurasi server `.streamlit/config.toml`. |

## Tech Stack

| Teknologi | Fungsi |
|---|---|
| Python 3, Pandas, NumPy | Pengolahan, pembersihan (*data wrangling*), dan agregasi data transaksi |
| Scikit-Learn & Joblib | Pelatihan, evaluasi (`MAE`, `RMSE`, `R²`), dan serialisasi model prediksi |
| Jupyter Notebook / Google Colab | Eksplorasi data (EDA) dan eksperimen *Machine Learning* |
| Streamlit & `streamlit-autorefresh` | Antarmuka dashboard analitik real-time dengan penyegaran otomatis |
| Plotly | Grafik interaktif tren mingguan dan rata-rata harian |
| `psycopg2-binary`, `requests`, `python-dotenv` | Koneksi langsung ke database PostgreSQL Supabase (`DATABASE_URL`), REST API cadangan, dan konfigurasi environment |

## Cara Menjalankan Dashboard Streamlit

Dashboard produksi aktif di [https://dashboard-lapislabu.streamlit.app/](https://dashboard-lapislabu.streamlit.app/). Untuk menjalankan secara lokal, pastikan Python 3 sudah terpasang lalu jalankan dari folder `streamlit-app/`:

```bash
cd streamlit-app
pip install -r requirements.txt
streamlit run dashboard.py
```

Variabel lingkungan yang digunakan pada `streamlit-app/dashboard.py`:

| Variabel | Bawaan | Fungsi |
|---|---|---|
| `DATABASE_URL` | kosong (wajib di produksi) | Connection string PostgreSQL Supabase sebagai sumber data utama dashboard (`psycopg2`). |
| `LAPORAN_PAGE_URL` | `http://localhost:5173/laporan` | URL halaman Laporan pada Front-End React untuk navigasi dari *embed*. |
| `AUTOREFRESH_MS` | `5000` | Interval penyegaran data otomatis dalam milidetik (`0` untuk menonaktifkan). |
| `API_BASE_URL` | `http://127.0.0.1:8000/api/v1` | Endpoint cadangan layanan data transaksi apabila koneksi database tidak tersedia. |
| `SUPABASE_URL` | kosong | URL proyek Supabase untuk sumber data cadangan REST. |
| `SUPABASE_KEY` | kosong | Kunci akses Supabase untuk sumber data cadangan REST. |

## Bukti Implementasi & Checklist Pengerjaan

### 1. Data Analysis — 7/7 ✅

| # | Item | Status | Bukti |
|---|---|---|---|
| 1 | Mengidentifikasi dan menganalisis bersama tim masalah UMKM serta peran data dalam solusi | ✅ | `docs/business_problem.md` merumuskan masalah pencatatan operasional Lapis Labu Samarinda dan peran data untuk efisiensi biaya |
| 2 | Merumuskan pertanyaan bisnis yang dapat dijawab melalui analisis data | ✅ | 4 pertanyaan bisnis utama di `docs/business_problem.md` dan `data-analysis/notebook/Proyek_Analisis_Data_UMKM_Lapis_Labu_Samarinda.ipynb` |
| 3 | Melakukan seluruh tahapan pengolahan data (*data wrangling*) | ✅ | Tahap *Gathering*, *Assessing*, *Cleaning*, dan *Feature Engineering* pada notebook EDA (0 *missing values*, 0 duplikat) |
| 4 | Mengolah dan menganalisis data untuk menjawab pertanyaan bisnis disertai penjelasan proses dan hasil | ✅ | Analisis dominasi `Bahan Baku` (67% / Rp 227.067.770), puncak Minggu ke-47 (Rp 30.653.070), dan hari Jumat tertinggi (Rp 443.696/item) di notebook & `data-analysis/README.md` |
| 5 | Menyajikan temuan dan rekomendasi yang mudah dipahami serta relevan dengan solusi tim | ✅ | Visualisasi *bar chart*, tren mingguan/harian, *heatmap* korelasi, dan bagian *Conclusion & Recommendation* di notebook EDA |
| 6 | Menyediakan data atau hasil analisis yang dapat digunakan anggota tim lain disertai panduan penggunaannya | ✅ | `data-analysis/data/processed/dataset_bersih_UMKM_Lapis_Labu.csv` (`1.000` baris × `24` kolom) beserta panduan di `docs/data_dictionary.md` dan `docs/kesepakatan_data.md` |
| 7 | Memeriksa ketepatan data dan hasil analisis sebelum digunakan dalam solusi akhir | ✅ | Validasi tipe data, konsistensi `subtotal == satuan_harga * jumlah_barang`, dan verifikasi angka antara notebook dan dashboard |

### 2. Data Preparation & Feature Engineering — 4/4 ✅

| # | Item | Status | Bukti |
|---|---|---|---|
| 8 | Menyepakati kebutuhan dan format data bersama tim Gen AI, serta melabeli data dummy beserta sumber dan keterbatasannya | ✅ | `docs/kesepakatan_data.md` menetapkan format ISO tanggal, nominal murni, penamaan barang *Title Case*, dan label `sumber_data` (`primer umkm` vs `dummy`) beserta keterbatasannya |
| 9 | Melakukan pelabelan, transformasi, atau *feature engineering* sesuai kebutuhan model | ✅ | Penambahan 6 kolom fitur waktu (`bulan`, `minggu_ke`, `nama_hari`, `minggu_ke_bulan_ini`, `label_bulan`, `label_mingguan`) dan agregasi harian |
| 10 | Menyusun kamus data (*data dictionary*) agar dataset mudah digunakan | ✅ | `docs/data_dictionary.md` mendokumentasikan 5 tabel utama, tabel tambahan `ai_logs`, dan seluruh 24 kolom dataset bersih |
| 11 | Menyiapkan pembagian data yang sesuai untuk *training* dan *testing* serta mencegah kebocoran data | ✅ | Pemisahan *train/test split* pada notebook ML serta eliminasi fitur kolinear (`minggu_ke` dipisah dari `bulan`, $r = 0.97$) |

### 3. Machine Learning — 5/5 ✅

| # | Item | Status | Bukti |
|---|---|---|---|
| 12 | Mengembangkan model *regression*, deteksi anomali, dan pemantauan tren sesuai kebutuhan fitur | ✅ | Model regresi pengeluaran (`Linear Regression` & `Random Forest Regressor`), deteksi anomali *Z-Score* ($\text{Mean} + 2 \times \text{SD}$), dan pantauan kenaikan harga >10% |
| 13 | Melakukan *feature engineering* dan mengevaluasi pengaruhnya terhadap kinerja model | ✅ | Transformasi fitur waktu & agregasi subtotal item pada `Proyek_Machine_Learning_UMKM_Lapis_Labu_Samarinda.ipynb` |
| 14 | Menguji model pada data uji dengan pembagian data dan metrik evaluasi yang sesuai | ✅ | Evaluasi data uji menggunakan metrik `MAE`, `RMSE`, dan `R²` |
| 15 | Membandingkan hasil model dan menjelaskan keterbatasannya | ✅ | `Linear Regression` (`MAE` Rp 416.977; `RMSE` Rp 563.331; `R²` 0,0081) mengungguli `Random Forest Regressor` (`MAE` Rp 479.981; `RMSE` Rp 648.144; `R²` -0,3130) dan disimpan ke `.joblib`, disertai catatan keterbatasan data historis & *outlier* |
| 16 | Mengintegrasikan hasil prediksi/analitik ke aplikasi web bersama tim Full-stack | ✅ | Logika deteksi anomali dan pantauan stabilitas harga berjalan di `streamlit-app/dashboard.py` dan terintegrasi ke Front-End React (`StreamlitBeranda.jsx`) |

### 4. Streamlit Dashboard — 5/5 ✅

| # | Item | Status | Bukti |
|---|---|---|---|
| 17 | Mengembangkan dasbor interaktif menggunakan Streamlit dan Plotly | ✅ | `streamlit-app/dashboard.py` dideploy aktif di [https://dashboard-lapislabu.streamlit.app/](https://dashboard-lapislabu.streamlit.app/) |
| 18 | Menampilkan indikator bisnis dan filter yang relevan untuk memahami kondisi bisnis | ✅ | Kartu KPI pengeluaran, `Top: Bahan Baku`, 4 kartu pantauan bahan baku utama, filter periode & kategori, grafik tren mingguan/harian, dan tabel deteksi anomali |
| 19 | Menyediakan pembaruan data melalui koneksi ke sumber data | ✅ | Terhubung langsung ke database PostgreSQL Supabase melalui `DATABASE_URL` (`psycopg2-binary`) dengan *auto-refresh* setiap 5 detik |
| 20 | Memprioritaskan data primer UMKM dan melabeli data pelengkap (*dummy*) dengan jelas | ✅ | Kolom `sumber_data` membedakan data primer UMKM dan data pelengkap sesuai karakteristik asli |
| 21 | Mengintegrasikan dasbor ke aplikasi web bersama tim Full-stack | ✅ | Disematkan ke komponen `StreamlitBeranda.jsx` di Front-End React (`VITE_DASHBOARD_URL`) dengan sinkronisasi tema & navigasi ke `/laporan` |

## Dokumentasi Lain

| Dokumen | Penjelasan |
|---|---|
| [Dashboard Streamlit (Live)](https://dashboard-lapislabu.streamlit.app/) | Aplikasi dashboard analitik yang telah dideploy di Streamlit Community Cloud |
| [Data Analysis README](./data-analysis/README.md) | Rincian sumber data, pertanyaan bisnis, *insight*, dan alur notebook EDA |
| [Machine Learning README](./machine-learning/README.md) | Fokus analitik, perbandingan model, deteksi anomali, dan pantauan harga |
| [Streamlit App README](./streamlit-app/README.md) | Fitur dashboard, konfigurasi `DATABASE_URL`, dan panduan *deployment* |
| [Business Problem](./docs/business_problem.md) | Latar belakang masalah, pertanyaan bisnis, dan metrik analitik |
| [Data Dictionary](./docs/data_dictionary.md) | Skema 5 tabel utama, tabel tambahan `ai_logs`, dan definisi 24 kolom dataset bersih |
| [Kesepakatan Data](./docs/kesepakatan_data.md) | Standar format nilai, aturan validasi, keterbatasan data dummy, dan integrasi antar-divisi |
| [Training Klasifikasi Pengeluaran OCR (AI)](training_klasifikasi_pengeluaran) | *Preprocessing* teks, pelatihan & perbandingan model klasifikasi (`LinearSVC` vs. *Naive Bayes*), serta ekspor `.joblib` |


# PENGUJIAN PERBANDINGAN MODEL

## Pengembangan AI & Machine Learning (Peran Klasifikasi OCR vs. Analisis & Prediksi ML)

Pada proyek **Lapis Labu Samarinda**, pemodelan dan pengolahan data cerdas dipisahkan berdasarkan perannya agar pengujian dan dokumentasinya jelas:
1. **Model Klasifikasi Kategori Item Nota / OCR (`MultinomialNB` vs. `LinearSVC`):** Mengklasifikasikan teks nama barang (`nama_barang`) hasil pembacaan nota/OCR ke dalam 4 kategori pengeluaran (**Bahan Baku**, **Kemasan**, **Operasional**, dan **Lainnya**) serta menyimpannya ke `model_klasifikasi_pengeluaran.joblib`.
2. **Model Regresi & Analisis Pola Transaksi ML (`Linear Regression` vs. `Random Forest Regressor` + Deteksi Anomali & Tren Harga):** Mengolah dataset transaksi historis (`dataset_bersih_UMKM_Lapis_Labu.csv`, 1.000 baris periode 1 Agustus – 30 November 2026) untuk mendeteksi transaksi janggal/anomali, memantau tren & kenaikan harga bahan baku, serta membandingkan model regresi untuk memprediksi `total_harga` (`model_prediksi_pengeluaran_lapis_labu.joblib`).

---

### 1. Pemisahan Peran
- **Peran Klasifikasi Kategori Item OCR:**
  - Menerima input teks nama item hasil ekstraksi nota/OCR, melakukan pembersihan teks (*preprocessing* seperti pemisahan *CamelCase*, pemisahan angka-huruf menempel, penghapusan satuan/kuantitas, dan normalisasi teks), lalu memprediksi kategorinya (**Bahan Baku**, **Kemasan**, **Operasional**, **Lainnya**).
  - Menyediakan mekanisme *fallback* **Out-of-Vocabulary (OOV)** sehingga jika tidak ada token yang dikenali kosakata TF-IDF (`nnz == 0`), hasilnya diarahkan ke `'Lainnya'` agar tidak memaksa menebak `'Bahan Baku'`.
- **Peran Machine Learning (Analisis Pola Transaksi & Prediksi Pengeluaran):**
  - Menyusun fitur waktu dan riwayat transaksi secara kronologis dengan pergeseran (`shift(1)`) dan *rolling window* agar bebas dari kebocoran data (*data leakage*).
  - Menjalankan deteksi transaksi janggal/anomali (nilai/perhitungan tidak wajar, `|z-score| > 2`, dan baris identik), menganalisis tren & kenaikan harga satuan (`satuan_harga`) bahan baku, serta mengevaluasi model regresi untuk memprediksi `total_harga`.

---

### 2. Pengujian & Perbandingan Model Klasifikasi Kategori Item OCR
Evaluasi dilakukan menggunakan fitur **TF-IDF (`ngram_range=(1, 2)`)** di dalam *pipeline* pada dataset `dataset_bersih_UMKM_Lapis_Labu.csv` ditambah **31 sampel augmentasi** (`augmentasi_ai`, total **1.031 baris**) dengan pembagian **Stratified Train-Test Split 80:20** (**824 baris latih** dan **207 baris uji**) serta **5-Fold Stratified Cross-Validation**:

| Model | Test Accuracy | Test F1-Score (Macro) | Test F1-Score (Weighted) | CV 5-Fold Acc (Mean ± Std) | CV 5-Fold F1-Macro (Mean ± Std) | Keterangan |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| Multinomial Naive Bayes (`alpha=0.5`) | 0,9903 | 0,9801 | 0,9903 | 0,9879 ± 0,0115 | 0,9782 ± 0,0206 | Model pembanding generatif berbasis TF-IDF |
| **LinearSVC (`class_weight='balanced'`, `C=1.0`)** | **0,9903** | **0,9791** | **0,9903** | **0,9891 ± 0,0118** | **0,9793 ± 0,0208** | **Terpilih** — rata-rata CV 5-Fold F1-Macro lebih tinggi & konsisten, serta Recall 1,00 pada kelas *Kemasan* |

- **Alasan pemilihan model:** **LinearSVC (Balanced)** dipilih sebagai model produksi (`model_klasifikasi_pengeluaran.joblib`, di-*refit* pada 100% data = 1.031 baris dengan 336 kosakata TF-IDF) karena memiliki skor rata-rata **5-Fold CV F1-Macro** yang lebih tinggi dan konsisten (`0,9793 ± 0,0208`), mencapai **Recall 1,00 pada kelas Kemasan**, serta menggunakan `class_weight='balanced'` untuk menangani ketidakseimbangan kelas.
- **Catatan & keterbatasan:** Pada pengujian *hold-out test set* (207 sampel), masing-masing model masih memiliki 2 kasus salah prediksi (seperti *Konsumsi Rapat Tim* atau *Biaya Servis Kulkas* sebelum di-*refit* ke seluruh data), sehingga tetap dilengkapi *OOV fallback* ke `'Lainnya'` dan dapat dikoreksi manual oleh pengguna bila diperlukan.

---

### 3. Pengujian & Perbandingan Model Regresi Machine Learning (`total_harga`)
Evaluasi dilakukan pada dataset transaksi (`dataset_bersih_UMKM_Lapis_Labu.csv`, 1.000 baris periode 1 Agustus – 30 November 2026) yang dibagi secara **kronologis 80:20 tanpa *shuffle*** (800 baris awal untuk *training* dan 200 baris akhir untuk *testing*) menggunakan fitur waktu, `kode_kategori`, dan riwayat `rata_pengeluaran_sebelumnya` (`shift(1)`):

| Model | MAE (Rp) | RMSE (Rp) | R² | Keterangan |
| :--- | :---: | :---: | :---: | :--- |
| **Linear Regression (Baseline)** | **416.976,64** | **563.331,45** | **0,0081** | **Terpilih** — galat (MAE & RMSE) lebih rendah pada data uji saat ini serta mudah dijelaskan |
| Random Forest Regressor (`n_estimators=200`) | 475.761,98 | 643.995,40 | -0,2963 | Galat lebih tinggi pada data uji saat ini |

- **Alasan pemilihan model:** **Linear Regression (Baseline)** dipilih dan disimpan ke `model_prediksi_pengeluaran_lapis_labu.joblib` (serta diuji pemuatan ulangnya dengan `joblib.load`) karena menghasilkan nilai **MAE** dan **RMSE** yang lebih kecil dibanding *Random Forest Regressor* pada eksperimen data uji ini.
- **Keterbatasan & rujukan operasional:** Rentang data masih terbatas pada 4 bulan (Agustus–November 2026) dengan gabungan data primer UMKM dan data *dummy* terskenario, serta terdapat lonjakan transaksi ekstrem (*outliers*) yang memengaruhi *error* seperti RMSE. Oleh karena itu, hasil prediksi regresi dipakai sebagai indikator awal, sedangkan **deteksi transaksi janggal/anomali** dan **analisis tren/kenaikan harga satuan bahan baku** menjadi rujukan utama pemantauan operasional harian.
