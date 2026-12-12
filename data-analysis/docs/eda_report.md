# Exploratory Data Analysis (EDA) Report
## UMKM Lapis Labu Samarinda

## 1. Pendahuluan

Exploratory Data Analysis (EDA) merupakan tahapan eksplorasi data yang bertujuan memahami karakteristik dataset, menemukan pola, serta memperoleh informasi yang dapat digunakan untuk menjawab pertanyaan bisnis.

Pada proyek UMKM Lapis Labu Samarinda, analisis difokuskan pada data pengeluaran operasional selama periode Agustus–November 2026.

Tahapan analisis meliputi:

1. Data Gathering
2. Data Assessing
3. Data Cleaning
4. Feature Engineering
5. Exploratory Data Analysis
6. Insight dan Rekomendasi

## 2. Data Wrangling

Data Wrangling dilakukan untuk memastikan dataset memiliki struktur dan kualitas yang memadai sebelum digunakan dalam proses analisis.

### 2.1 Data Gathering

Dataset diperoleh dari penggabungan data primer UMKM dan data dummy terskenario berdasarkan Data Dictionary yang telah disepakati tim.

Dataset memuat informasi mengenai:

- Identitas detail transaksi.
- Tanggal nota.
- Identitas pengguna yang mencatat transaksi.
- Nama toko atau tempat pembelian.
- Kategori pengeluaran.
- Nama barang atau produk.
- Harga satuan.
- Jumlah barang.
- Subtotal.
- Total transaksi.
- Lampiran nota.
- Catatan transaksi.
- Sumber data.

Dataset dimuat menggunakan library Pandas dengan fungsi `read_csv()`.

```python
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import warnings

warnings.filterwarnings('ignore')
sns.set_theme(style="whitegrid")

df_lapis = pd.read_csv("dataset_UMKM_Lapis_Labu.csv")

display(df_lapis.head())
```

### 2.2 Data Assessing

Tahap Data Assessing dilakukan untuk memeriksa kualitas data, meliputi informasi kolom, tipe data, missing values, duplikasi, dan kewajaran nilai numerik.

Pemeriksaan dilakukan menggunakan kode berikut:

```python
# Memeriksa informasi dataset
df_lapis.info()

# Memeriksa missing values
print("Jumlah Missing Values:",
      df_lapis.isna().sum().sum())

# Memeriksa data duplikat
print("Jumlah Data Duplikat:",
      df_lapis.duplicated().sum())

# Memeriksa statistik deskriptif
display(
    df_lapis[
        ['satuan_harga', 'jumlah_barang', 'total_harga']
    ].describe()
)
```

**Hasil pemeriksaan berdasarkan instruksi proyek:**

| Aspek Pemeriksaan | Hasil |
|---|---|
| Missing Values | 0 |
| Baris Duplikat | 0 |
| Nilai Minimum `total_harga` | Positif |
| Tipe Data `tanggal_nota` | Object (sebelum cleaning) |

**Interpretasi:**

1. Tidak ditemukan missing values pada hasil pemeriksaan yang tercantum dalam instruksi.
2. Tidak ditemukan baris duplikat berdasarkan pemeriksaan `duplicated()`.
3. Nilai minimum pada kolom `total_harga` bernilai positif sehingga tidak ditemukan nominal negatif.
4. Kolom `tanggal_nota` masih bertipe object sehingga perlu dikonversi menjadi datetime untuk mendukung analisis berdasarkan waktu.

### 2.3 Data Cleaning

Pembersihan data dilakukan dengan mengubah tipe data tanggal dari object menjadi datetime.

Proses ini diperlukan agar tanggal transaksi dapat digunakan untuk pengelompokan berdasarkan bulan, minggu, dan hari.

```python
# Membersihkan format tanggal
df_lapis['tanggal_nota'] = pd.to_datetime(
    df_lapis['tanggal_nota']
)

# Memeriksa hasil perubahan tipe data
df_lapis.info()
```

**Hasil:**

Kolom `tanggal_nota` berhasil dikonversi menjadi `datetime64[ns]`.

### 2.4 Feature Engineering

Feature Engineering dilakukan dengan membuat beberapa kolom turunan dari tanggal transaksi.

Kolom tambahan yang dibuat meliputi:

| Nama Fitur | Keterangan |
|---|---|
| `bulan` | Nomor bulan transaksi |
| `minggu_ke` | Nomor minggu berdasarkan kalender ISO |
| `nama_hari` | Nama hari transaksi dalam Bahasa Indonesia |

Implementasi:

```python
# Mengambil informasi bulan
df_lapis['bulan'] = (
    df_lapis['tanggal_nota'].dt.month
)

# Mengambil minggu berdasarkan kalender ISO
df_lapis['minggu_ke'] = (
    df_lapis['tanggal_nota'].dt.isocalendar().week
)

# Mapping nama hari ke Bahasa Indonesia
map_hari = {
    0: 'Senin',
    1: 'Selasa',
    2: 'Rabu',
    3: 'Kamis',
    4: 'Jumat',
    5: 'Sabtu',
    6: 'Minggu'
}

df_lapis['nama_hari'] = (
    df_lapis['tanggal_nota']
    .dt.dayofweek
    .map(map_hari)
)

# Menentukan urutan kategori hari
kategori_hari = [
    'Senin', 'Selasa', 'Rabu', 'Kamis',
    'Jumat', 'Sabtu', 'Minggu'
]

df_lapis['nama_hari'] = pd.Categorical(
    df_lapis['nama_hari'],
    categories=kategori_hari,
    ordered=True
)
```

**Hasil Feature Engineering:**

- Kolom `bulan` berhasil dibuat.
- Kolom `minggu_ke` berhasil dibuat menggunakan kalender ISO.
- Kolom `nama_hari` berhasil dibuat menggunakan pemetaan hari dalam Bahasa Indonesia.
- Urutan nama hari telah distandarisasi dari Senin hingga Minggu.

Fitur-fitur tersebut digunakan untuk mendukung analisis tren pengeluaran berdasarkan waktu.

### 2.5 Ekspor Dataset Bersih

Setelah proses Data Cleaning dan Feature Engineering, dataset diekspor menjadi file CSV untuk digunakan dalam tahap analisis dan integrasi dashboard.

```python
df_lapis.to_csv(
    "dataset_bersih_UMKM_Lapis_Labu.csv",
    index=False
)
```

Nama file tersebut mengikuti nama ekspor yang tercantum dalam instruksi proyek.

## 3. Hasil Exploratory Data Analysis

EDA difokuskan pada dua pertanyaan bisnis yang telah dianalisis dalam instruksi proyek.

### 3.1 Analisis Kategori Pengeluaran Operasional

**Pertanyaan Bisnis:**

Kategori pengeluaran operasional mana (Bahan Baku, Kemasan, Operasional, atau Lainnya) yang memiliki persentase dan total nominal rupiah tertinggi selama periode Agustus–November 2026?

**Metode Analisis:**

1. Mengelompokkan data berdasarkan `nama_kategori`.
2. Menghitung total pengeluaran setiap kategori.
3. Menghitung persentase kontribusi setiap kategori.
4. Mengurutkan kategori berdasarkan total pengeluaran.
5. Memvisualisasikan hasil menggunakan Bar Chart.

Kode agregasi yang digunakan:

```python
agregasi_kat = (
    df_lapis.groupby('nama_kategori')
    .agg(
        total_pengeluaran=('total_harga', 'sum')
    )
    .reset_index()
)

total_semua = agregasi_kat[
    'total_pengeluaran'
].sum()

agregasi_kat['persentase (%)'] = (
    agregasi_kat['total_pengeluaran']
    / total_semua
) * 100

agregasi_kat = agregasi_kat.sort_values(
    by='total_pengeluaran',
    ascending=False
).reset_index(drop=True)
```

**Hasil dan Temuan:**

Berdasarkan interpretasi visualisasi pada instruksi proyek, kategori **Bahan Baku** menempati urutan pertama dan mendominasi pengeluaran operasional UMKM.

Temuan ini menunjukkan bahwa pembelian bahan baku merupakan salah satu komponen penting yang perlu diperhatikan dalam pengelolaan biaya operasional.

**Insight:**

- Pengeluaran bahan baku menjadi fokus utama dalam evaluasi biaya.
- Perubahan harga bahan baku berpotensi memengaruhi total pengeluaran.
- Pemantauan harga bahan baku dapat membantu pemilik mengantisipasi kenaikan biaya pembelian.

**Rekomendasi:**

Pemilik disarankan untuk memantau pengeluaran bahan baku secara berkala, membandingkan harga pembelian antarperiode, serta mengevaluasi perubahan harga dari pemasok.

### 3.2 Analisis Tren Pengeluaran Mingguan dan Rata-rata Harian

**Pertanyaan Bisnis:**

Bagaimana perubahan total pengeluaran operasional Lapis Labu tiap minggu dan hari apa dalam seminggu yang mencatat rata-rata nominal pengeluaran tertinggi selama periode Agustus–November 2026?

**Metode Analisis:**

Analisis dilakukan melalui dua pendekatan.

**A. Tren Pengeluaran Mingguan**

Data dikelompokkan berdasarkan minggu dalam bulan menggunakan pembagian tanggal menjadi interval tujuh hari.

```python
df_lapis['minggu_ke_bulan_ini'] = (
    (df_lapis['tanggal_nota'].dt.day - 1) // 7
) + 1

map_bulan = {
    8: 'Agt',
    9: 'Sep',
    10: 'Okt',
    11: 'Nov',
    12: 'Des'
}

df_lapis['label_bulan'] = (
    df_lapis['tanggal_nota']
    .dt.month
    .map(map_bulan)
)

df_lapis['label_mingguan'] = (
    "M" +
    df_lapis['minggu_ke_bulan_ini'].astype(str) +
    " " +
    df_lapis['label_bulan']
)
```

Selanjutnya, data dikelompokkan berdasarkan label mingguan dan divisualisasikan menggunakan Line Chart.

**B. Rata-rata Pengeluaran Harian**

Data dikelompokkan berdasarkan nama hari untuk menghitung rata-rata nominal pengeluaran setiap hari.

```python
rata_harian = (
    df_lapis.groupby('nama_hari')
    ['total_harga']
    .mean()
    .reset_index()
)
```

Hasilnya divisualisasikan menggunakan Bar Chart.

**Hasil dan Temuan:**

Berdasarkan interpretasi grafik pada instruksi proyek, ditemukan beberapa hal:

1. **Fluktuasi Pengeluaran Mingguan**

   Total pengeluaran setiap minggu menunjukkan perubahan yang cukup fluktuatif. Beberapa minggu mencatat pengeluaran lebih dari Rp25 juta, sementara minggu lainnya mengalami penurunan yang cukup signifikan.

   Pola tersebut diinterpretasikan sebagai indikasi bahwa pembelian kebutuhan operasional dapat bergantung pada aktivitas restok dalam jumlah besar.

2. **Rata-rata Pengeluaran Harian**

   Hari Jumat tercatat memiliki rata-rata nominal pengeluaran tertinggi, yaitu sekitar **Rp776.000**, kemudian disusul oleh hari Sabtu.

**Insight:**

- Pengeluaran mingguan tidak selalu memiliki nominal yang sama.
- Aktivitas pembelian dalam jumlah besar berpotensi menyebabkan peningkatan pengeluaran pada minggu tertentu.
- Jumat dan Sabtu merupakan hari dengan rata-rata pengeluaran yang relatif tinggi berdasarkan hasil analisis yang dilaporkan.

**Rekomendasi:**

Pemilik disarankan untuk memperhatikan kebutuhan dana operasional menjelang akhir pekan, khususnya pada hari Jumat dan Sabtu.

Persiapan dana dapat dilakukan sebelum periode tersebut agar kegiatan pembelian kebutuhan operasional tidak mengalami hambatan.

## 4. Rencana Analisis Lanjutan

Selain dua pertanyaan bisnis yang telah dianalisis, terdapat dua analisis lanjutan yang direncanakan dalam proyek.

### 4.1 Deteksi Anomali Pengeluaran

Analisis ini bertujuan mengidentifikasi transaksi dengan nominal pengeluaran yang menyimpang dari pola umum.

Metode yang direncanakan adalah Z-Score dengan ambang batas pengeluaran tinggi berdasarkan:

`Mean + 2 × Standard Deviation`

Hasil analisis direncanakan ditampilkan sebagai peringatan transaksi yang perlu diperiksa lebih lanjut.

**Status:** Belum terdapat hasil eksekusi dan evaluasi deteksi anomali dalam bagian EDA pada instruksi yang tersedia.

### 4.2 Analisis Tren Harga Bahan Baku

Analisis ini bertujuan mengamati perubahan harga satuan bahan baku berdasarkan riwayat transaksi.

Model yang direncanakan untuk dibandingkan:

- Linear Regression
- Random Forest

Evaluasi model direncanakan menggunakan:

- Mean Absolute Error (MAE)
- Root Mean Squared Error (RMSE)
- R-squared (R²)

Hasil analisis direncanakan ditampilkan dalam bentuk grafik perubahan harga dan informasi prediksi.

**Status:** Belum terdapat hasil pelatihan, evaluasi, maupun metrik performa model dalam bagian EDA pada instruksi yang tersedia.

## 5. Catatan Validasi dan Keterbatasan Analisis

Beberapa hal perlu diperhatikan sebelum hasil EDA digunakan sebagai dasar pengambilan keputusan.

### 5.1 Risiko Penghitungan Ganda `total_harga`

Dataset memiliki struktur detail transaksi. Satu transaksi dapat terdiri dari beberapa baris barang dengan `id_pengeluaran` yang sama.

Pada struktur tersebut, nilai `total_harga` dapat muncul berulang pada setiap baris detail transaksi.

Karena itu, penggunaan:

```python
df_lapis.groupby('nama_kategori').agg(
    total_pengeluaran=('total_harga', 'sum')
)
```

berpotensi menghitung total transaksi secara berulang.

Hal yang sama perlu diperhatikan pada agregasi mingguan dan rata-rata harian.

**Rekomendasi perbaikan:**

- Gunakan `subtotal` untuk analisis nilai pengeluaran per barang atau kategori.
- Gunakan satu nilai `total_harga` per `id_pengeluaran` untuk analisis total transaksi.
- Pastikan metode agregasi disesuaikan dengan tujuan analisis.
- Hitung ulang hasil visualisasi setelah validasi dilakukan.

### 5.2 Perbedaan Definisi Minggu

Dalam instruksi terdapat dua fitur waktu:

- `minggu_ke`: nomor minggu berdasarkan kalender ISO.
- `minggu_ke_bulan_ini`: pembagian minggu berdasarkan kelompok tanggal 1–7, 8–14, dan seterusnya.

Keduanya memiliki definisi yang berbeda.

Penggunaan fitur perlu diseragamkan agar hasil analisis mingguan konsisten.

### 5.3 Keterbatasan Data

Dataset merupakan gabungan data primer UMKM dan data dummy terskenario.

Oleh karena itu, analisis perlu memperhatikan kolom `sumber_data` agar hasil dari data aktual dan data simulasi tidak disimpulkan sebagai satu kondisi yang sepenuhnya berasal dari transaksi nyata.

### 5.4 Keterbatasan Hasil Model

Analisis deteksi anomali dan prediksi harga bahan baku masih memerlukan proses implementasi serta evaluasi lebih lanjut.

Hasil model tidak boleh dianggap sebagai keputusan final tanpa pemeriksaan dan validasi terhadap data.

## 6. Kesimpulan

Berdasarkan hasil Data Wrangling dan EDA yang tercantum dalam instruksi proyek, diperoleh beberapa temuan utama:

1. Dataset telah melalui pemeriksaan missing values, duplikasi, dan tipe data.
2. Kolom tanggal berhasil dikonversi menjadi datetime.
3. Fitur waktu berupa bulan, minggu, dan nama hari berhasil dibuat.
4. Kategori Bahan Baku menjadi kategori dengan pengeluaran tertinggi berdasarkan interpretasi EDA yang dilaporkan.
5. Pengeluaran mingguan menunjukkan pola fluktuatif.
6. Hari Jumat memiliki rata-rata nominal pengeluaran tertinggi, sekitar Rp776.000, disusul hari Sabtu.

Hasil analisis tersebut dapat menjadi dasar pengembangan dashboard pemantauan pengeluaran operasional UMKM Lapis Labu Samarinda.

Namun, validasi ulang agregasi `total_harga` perlu dilakukan sebelum angka dan visualisasi digunakan sebagai hasil final.

## 7. Referensi Dokumentasi

- [`data_dictionary.md`](./data_dictionary.md) — Struktur dan definisi kolom dataset.
- [`business_problem.md`](./business_problem.md) — Latar belakang dan pertanyaan bisnis.
- [`data_usage_guide.md`](./data_usage_guide.md) — Panduan penggunaan dataset.