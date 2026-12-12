# Data Science | Lapis Labu AI Expense Tracker

## Deskripsi Pengerjaan

Direktori `data-science/` berisi seluruh alur kerja analitik data, pemodelan *Machine Learning*, dan dasbor visualisasi untuk operasional **UMKM Lapis Labu Samarinda**. Hasil dari modul ini menjadi sumber analitik dan dasbor yang disematkan pada aplikasi web Si Lapis Labu (khususnya komponen `StreamlitBeranda` untuk peran `Owner`) dan dapat diakses langsung di [Dashboard Streamlit Lapis Labu](https://dashboard-lapislabu.streamlit.app/).

Yang dikerjakan tim Data Science:

- **Analisis data eksploratif (EDA) & pembersihan data:** mengolah 1.000 baris transaksi periode Agustus – November 2026 menjadi dataset bersih tervalidasi (`1.000` baris × `24` kolom) untuk menjawab pertanyaan bisnis utama.
- **Rekayasa fitur waktu & korelasi:** membentuk 6 kolom turunan waktu (`bulan`, `minggu_ke`, `nama_hari`, `minggu_ke_bulan_ini`, `label_bulan`, `label_mingguan`) dan memetakan korelasi harga satuan terhadap subtotal ($r = 0.55$).
- **Deteksi anomali & pantauan stabilitas harga:** merancang sistem peringatan dini berbasis *Z-Score* untuk transaksi bernominal ekstrem serta pemantauan kenaikan harga >10% pada 25 item rutin.
- **Pemodelan prediksi pengeluaran:** melatih dan mengevaluasi model `Linear Regression` (baseline) dan `Random Forest Regressor`, lalu menyimpan model terbaik ke format `.joblib`.
- **Dashboard interaktif Streamlit:** membangun `dashboard.py` yang terhubung ke database aktif/API dengan *auto-refresh* setiap 5 detik, KPI pengeluaran, grafik tren mingguan & harian, pantauan harga bahan baku utama, serta panel deteksi anomali.

| Modul | Folder | Fokus Utama |
|---|---|---|
| Data Analysis | `data-analysis/` | Pembersihan data, *feature engineering*, EDA, dan visualisasi |
| Machine Learning | `machine-learning/` | Deteksi anomali, pantauan inflasi harga item, pelatihan & evaluasi model `.joblib` |
| Streamlit App | `streamlit-app/` | Dashboard analitik real-time untuk *Owner* ([Live App](https://dashboard-lapislabu.streamlit.app/)) |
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
| Python 3, Pandas, NumPy | Pengolahan, pembersihan, dan agregasi data transaksi |
| Scikit-Learn & Joblib | Pelatihan, evaluasi (`MAE`, `RMSE`, `R²`), dan serialisasi model prediksi |
| Jupyter Notebook / Google Colab | Eksplorasi data (EDA) dan eksperimen *Machine Learning* |
| Streamlit & `streamlit-autorefresh` | Antarmuka dashboard analitik real-time dengan penyegaran otomatis |
| Plotly | Grafik interaktif tren mingguan dan rata-rata harian |
| `requests`, `python-dotenv`, `psycopg2-binary` | Koneksi ke REST API / Supabase / PostgreSQL dan konfigurasi environment |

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
| `API_BASE_URL` | `http://127.0.0.1:8000/api/v1` | Endpoint dasar layanan data transaksi. |
| `LAPORAN_PAGE_URL` | `http://localhost:5173/laporan` | URL halaman Laporan pada Front-End React untuk navigasi dari *embed*. |
| `AUTOREFRESH_MS` | `5000` | Interval penyegaran data otomatis dalam milidetik (`0` untuk menonaktifkan). |
| `SUPABASE_URL` | kosong | URL proyek Supabase untuk sumber data cadangan. |
| `SUPABASE_KEY` | kosong | Kunci akses Supabase. |

## Bukti Implementasi Tech Stack

| Item | Bukti |
|---|---|
| Dataset bersih tervalidasi lintas tim | `data-analysis/data/processed/dataset_bersih_UMKM_Lapis_Labu.csv` (`1.000` baris × `24` kolom, 0 *missing values*, 0 duplikat) |
| Analisis eksploratif & insight bisnis terdokumentasi | `data-analysis/notebook/Proyek_Analisis_Data_UMKM_Lapis_Labu_Samarinda.ipynb` |
| Model prediksi dilatih, dievaluasi, dan disimpan | `machine-learning/models/model_prediksi_pengeluaran_lapis_labu.joblib` (`Linear Regression` lebih unggul dari `Random Forest Regressor`) |
| Logika deteksi anomali & pantauan harga diterapkan | `streamlit-app/dashboard.py` (*Z-Score* anomali + peringatan kenaikan harga >10% pada 25 item rutin) |
| Dashboard aktif & terhubung ke Front-End | [Dashboard Streamlit](https://dashboard-lapislabu.streamlit.app/) disematkan melalui komponen `StreamlitBeranda.jsx` di Front-End React |

## Dokumentasi Lain

| Dokumen | Penjelasan |
|---|---|
| [Dashboard Streamlit (Live)](https://dashboard-lapislabu.streamlit.app/) | Aplikasi dashboard analitik yang telah dideploy di Streamlit Community Cloud |
| [Data Analysis README](./data-analysis/README.md) | Rincian sumber data, pertanyaan bisnis, *insight*, dan alur notebook EDA |
| [Machine Learning README](./machine-learning/README.md) | Fokus analitik, perbandingan model, deteksi anomali, dan pantauan harga |
| [Streamlit App README](./streamlit-app/README.md) | Fitur dashboard, konfigurasi *environment variables*, dan panduan *deployment* |
| [Business Problem](./docs/business_problem.md) | Latar belakang masalah, pertanyaan bisnis, dan metrik analitik |
| [Data Dictionary](./docs/data_dictionary.md) | Skema 5 tabel database dan definisi 24 kolom dataset bersih |
| [Kesepakatan Data](./docs/kesepakatan_data.md) | Standar format nilai, aturan validasi, dan integrasi antar-divisi |
