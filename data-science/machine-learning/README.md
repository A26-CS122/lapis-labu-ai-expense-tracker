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
3. **Model Prediksi Pengeluaran (`Linear Regression` vs `Random Forest Regressor`):** memprediksi nominal pengeluaran sebagai gambaran awal. Penjelasan lengkap, hasil evaluasi, dan cara memakainya ada di bagian [Model Prediksi Pengeluaran](#model-prediksi-pengeluaran) di bawah.

## Penyesuaian Fitur & Pencegahan Kebocoran Data

- Pembagian data *training* dan *testing* dilakukan secara terpisah agar evaluasi dilakukan pada data yang belum pernah dilihat model.
- Menghindari multikolinearitas dengan menggunakan indeks waktu mingguan (`minggu_ke`) atau tanggal transaksi (`tanggal_nota`) secara terpisah dari fitur `bulan` (karena korelasi keduanya mencapai $r = 0.97$).
- Menggunakan nilai `subtotal` pada tingkat rincian item untuk mencegah penghitungan ganda pada nota yang memuat lebih dari satu barang.

## Model Prediksi Pengeluaran

### Tujuan

Memprediksi nominal pengeluaran (`total_harga`) pada transaksi berikutnya berdasarkan waktu, kategori, dan rata-rata pengeluaran sebelumnya. Hasilnya dipakai sebagai gambaran awal pola pengeluaran, bukan sebagai acuan utama keputusan (lihat bagian hasil dan keterbatasan).

### Data & Fitur

| Item | Keterangan |
|---|---|
| Data | `data/dataset_bersih_UMKM_Lapis_Labu.csv` (1.000 baris, Agustus – November 2026) |
| Target | `total_harga` |
| `hari` | Tanggal (1–31) dari `tanggal_nota` |
| `bulan` | Nomor bulan dari `tanggal_nota` (8–11) |
| `kode_kategori` | Kategori dalam angka: Bahan Baku = 0, Kemasan = 1, Lainnya = 2, Operasional = 3 |
| `rata_pengeluaran_sebelumnya` | Rata-rata `total_harga` dari maksimal 7 transaksi sebelumnya (`shift(1)` + `rolling`), baris saat ini tidak ikut dihitung |

### Pembagian Data

- Data diurutkan berdasarkan `tanggal_nota`, lalu dibagi **80% latih (800 baris)** dan **20% uji (200 baris)** secara berurutan waktu, tanpa pengacakan.
- Data uji adalah periode paling akhir (10 – 30 November 2026), sehingga model diuji pada data yang belum pernah dilihat dan informasi masa depan tidak ikut masuk ke pelatihan.

### Model yang Dicoba

| Model | Peran | Pengaturan |
|---|---|---|
| `Linear Regression` | Model dasar (*baseline*) | Bawaan; nilai kosong diisi median yang dihitung dari data latih saja |
| `Random Forest Regressor` | Model pembanding | `n_estimators=200`, `random_state=42` |

### Hasil Evaluasi (Data Uji)

| Model | MAE (Rp) | RMSE (Rp) | R² |
|---|---|---|---|
| `Linear Regression` (baseline) | 416.977 | 563.331 | 0,0081 |
| `Random Forest Regressor` | 479.981 | 648.144 | -0,3130 |

- **Model terpilih:** `Linear Regression`, karena MAE dan RMSE lebih kecil. Disimpan di `models/model_prediksi_pengeluaran_lapis_labu.joblib`.
- **Cara membaca:** MAE berarti rata-rata prediksi meleset sekitar Rp 417 ribu per transaksi. R² mendekati 0 berarti model hampir tidak lebih baik daripada menebak rata-rata, dan R² negatif (Random Forest) berarti lebih buruk daripada menebak rata-rata.

### Keterbatasan

- Jumlah data historis masih sedikit (sekitar 4 bulan) dan sebagian besar masih data *dummy* (955 dari 1.000 baris), sehingga pola yang dipelajari belum tentu mewakili pola belanja asli.
- Nominal transaksi sangat bervariasi dan ada lonjakan ekstrem (mendekati Rp 5.000.000), yang membuat error model besar.
- Fitur yang dipakai masih sederhana (waktu, kategori, rata-rata sebelumnya), belum memuat informasi seperti nama barang atau toko.
- Karena itu model ini diposisikan sebagai *baseline* awal. Model perlu dilatih ulang saat data riil UMKM sudah lebih banyak.

### Cara Memakai Model

```python
import joblib
import numpy as np

model = joblib.load("models/model_prediksi_pengeluaran_lapis_labu.joblib")

# urutan fitur: hari, bulan, kode_kategori, rata_pengeluaran_sebelumnya
contoh = np.array([[15, 12, 0, 450000]])  # tanggal 15, bulan 12, Bahan Baku
print(model.predict(contoh))  # prediksi total_harga (Rp)
```

Catatan: model dilatih dengan `scikit-learn` 1.6.1, sebaiknya dimuat dengan versi yang sama.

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