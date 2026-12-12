# Machine Learning & Analitik | Lapis Labu AI Expense Tracker

## Deskripsi Pengerjaan

Modul ini berfokus pada pengembangan model prediksi pengeluaran operasional serta komponen analitik cerdas untuk memantau operasional **UMKM Lapis Labu Samarinda**. Berdasarkan temuan eksplorasi data pada tahap Data Analysis, modul ini melatih model regresi pengeluaran, merancang pemantauan stabilitas harga bahan baku rutin, serta membangun sistem peringatan dini (*early warning*) untuk mendeteksi transaksi bernominal tidak wajar.

## Sumber & Struktur Data

1. **Dataset Historis Bersih:** Menggunakan `data/dataset_bersih_UMKM_Lapis_Labu.csv` (salinan dari `../data-analysis/data/processed/dataset_bersih_UMKM_Lapis_Labu.csv`, `1.000` baris × `24` kolom) sebagai basis pelatihan model dan kalibrasi ambang batas (*threshold*).
2. **Data Transaksi Aktif:** Membaca catatan transaksi yang tersimpan di database PostgreSQL Supabase sesuai struktur pada [Data Dictionary](../docs/data_dictionary.md).

## Struktur Folder

| Lokasi | Isi |
|---|---|
| `data/dataset_bersih_UMKM_Lapis_Labu.csv` | Dataset bersih (`1.000` baris × `24` kolom) untuk eksperimen dan pelatihan model. |
| `notebooks/Proyek_Machine_Learning_UMKM_Lapis_Labu_Samarinda.ipynb` | Notebook transformasi fitur, deteksi anomali, analisis kenaikan harga, pembagian data *train/test*, serta pelatihan & evaluasi model. |
| `models/model_prediksi_pengeluaran_lapis_labu.joblib` | Artefak model prediksi terbaik hasil pelatihan (`Linear Regression`). |

## Fokus Pengembangan & Fitur Analitik

1. **Sistem Peringatan Dini (Deteksi Anomali Transaksi):**
   - Merespons karakteristik distribusi pengeluaran yang miring ke kanan (*right-skewed*) dengan mendeteksi transaksi yang memiliki lonjakan nominal ekstrem berbasis ambang batas *Z-Score* ($\text{Mean} + 2 \times \text{SD}$).
   - Memberikan penandaan otomatis (`Nominal sangat tinggi`) beserta frekuensi kemunculan item agar pemilik usaha dapat meninjau kewajaran belanja atau potensi salah ketik (*typo*).
2. **Pemantauan Stabilitas Harga Item Rutin:**
   - Merespons korelasi kuat antara harga satuan dan lonjakan subtotal ($r = 0.55$) dengan memantau konsistensi harga satuan pada 25 item yang paling rutin dibeli.
   - Memberikan indikator status stabilitas (`Stabil`) atau peringatan otomatis apabila terdeteksi kenaikan harga satuan melebihi ambang batas **>10%**.
3. **Model Prediksi Pengeluaran (`Linear Regression` vs `Random Forest Regressor`):**
   - Mengevaluasi performa prediksi pada data uji menggunakan metrik `MAE`, `RMSE`, dan `R²`.
   - **Linear Regression (Baseline):** `MAE` **Rp 455.058,93**, `RMSE` **Rp 693.260,83**, dan `R²` **-0,1463**.
   - **Random Forest Regressor:** `MAE` **Rp 510.497,75**, `RMSE` **Rp 824.908,14**, dan `R²` **-0,6230**.
   - `Linear Regression` mencatat error lebih rendah dibanding `Random Forest Regressor` sehingga dipilih dan disimpan ke `models/model_prediksi_pengeluaran_lapis_labu.joblib`.
   - **Keterbatasan Model:** Performa prediksi dipengaruhi oleh keterbatasan jumlah data historis, fluktuasi pengeluaran harian, adanya lonjakan transaksi ekstrem (*outlier* mendekati Rp 5.000.000), serta campuran data primer UMKM dan data *dummy*.

## Penyesuaian Fitur & Pencegahan Kebocoran Data

- Pembagian data *training* dan *testing* dilakukan secara terpisah agar evaluasi dilakukan pada data yang belum pernah dilihat model.
- Menghindari multikolinearitas dengan menggunakan indeks waktu mingguan (`minggu_ke`) atau tanggal transaksi (`tanggal_nota`) secara terpisah dari fitur `bulan` (karena korelasi keduanya mencapai $r = 0.97$).
- Menggunakan nilai `subtotal` pada tingkat rincian item untuk mencegah penghitungan ganda pada nota yang memuat lebih dari satu barang.

## Checklist Implementasi Machine Learning

| # | Item | Status | Bukti |
|---|---|---|---|
| 1 | Pengembangan model sesuai kebutuhan fitur | ✅ | Model regresi (`Linear Regression` & `Random Forest Regressor`), deteksi anomali *Z-Score*, dan pantauan kenaikan harga >10% |
| 2 | *Feature engineering* & evaluasi pengaruhnya terhadap model | ✅ | Transformasi fitur waktu & agregasi subtotal item, serta eliminasi fitur kolinear (`minggu_ke` vs `bulan`) |
| 3 | Pengujian pada data uji dengan pembagian data & metrik evaluasi sesuai | ✅ | Evaluasi data uji dengan `MAE`, `RMSE`, dan `R²` di notebook ML |
| 4 | Perbandingan hasil antar-model & penjelasan keterbatasan | ✅ | `Linear Regression` vs `Random Forest Regressor` beserta catatan keterbatasan dataset & *outlier* |
| 5 | Integrasi hasil analitik/prediksi ke aplikasi web bersama tim Full-stack | ✅ | Artefak `.joblib` siap inferensi serta logika deteksi anomali & pantauan harga aktif di `../streamlit-app/dashboard.py` |

## Handover ke Tim Lanjutan

- **Model Prediksi:** `models/model_prediksi_pengeluaran_lapis_labu.joblib` siap dimuat ulang untuk inferensi/uji prediksi.
- **Logika Analitik Dashboard:** Aturan deteksi anomali dan pemantauan stabilitas harga rutin diterapkan langsung pada `../streamlit-app/dashboard.py`.
