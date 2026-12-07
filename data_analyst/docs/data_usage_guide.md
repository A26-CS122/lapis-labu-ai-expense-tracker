# Data Usage Guide
## Panduan Penggunaan Dataset UMKM Lapis Labu Samarinda

## 1. Deskripsi Dataset

Dataset ini digunakan untuk mendukung proses analisis pengeluaran operasional UMKM Lapis Labu Samarinda. Data berisi informasi transaksi pengeluaran, detail barang atau bahan yang dibeli, kategori pengeluaran, serta informasi pengguna yang melakukan pencatatan.

Dataset dimanfaatkan untuk membantu pemilik UMKM memahami pola pengeluaran, mengidentifikasi kategori biaya terbesar, memantau perubahan pengeluaran, dan menjadi dasar pengambilan keputusan operasional.

**Periode data:** Agustus–November 2026.

**Sumber data:**
- Data primer: data pengeluaran yang diperoleh dari UMKM Lapis Labu Samarinda.
- Data dummy: data simulasi yang digunakan untuk melengkapi kebutuhan pengembangan dan pengujian sistem.

> **Catatan:** Data primer dan dummy perlu dibedakan melalui kolom `sumber_data`. Jangan menganggap seluruh data dalam dataset merupakan transaksi aktual UMKM.

## 2. Struktur Dataset

Dataset memiliki beberapa kelompok informasi berikut:

| Kelompok | Kolom | Keterangan |
|---|---|---|
| Identitas Detail | `id_detail` | ID unik setiap detail pengeluaran. |
| Identitas Transaksi | `id_pengeluaran` | ID yang menghubungkan detail barang dengan satu transaksi pengeluaran. |
| Informasi Nota | `tanggal_nota` | Tanggal transaksi pada nota. |
| Informasi Pengguna | `id_user`, `nama_user`, `role_user` | Identitas dan peran pengguna yang mencatat pengeluaran. |
| Informasi Toko | `nama_toko` | Nama toko atau tempat pembelian. |
| Informasi Kategori | `id_kategori`, `nama_kategori` | Identitas dan nama kategori pengeluaran. |
| Informasi Barang | `id_produk`, `nama_barang` | Identitas dan nama barang yang dibeli. |
| Detail Pembelian | `satuan_harga`, `jumlah_barang`, `subtotal` | Harga satuan, jumlah barang, dan subtotal pembelian. |
| Total Transaksi | `total_harga` | Total nilai pengeluaran dalam satu transaksi. |
| Lampiran | `lampiran` | Informasi lampiran atau foto nota. |
| Catatan | `catatan` | Keterangan tambahan terkait pengeluaran. |
| Sumber Data | `sumber_data` | Penanda asal data, seperti data primer atau dummy. |

Untuk penjelasan setiap kolom secara lebih terperinci, gunakan file `data_dictionary.md`.

## 3. Persiapan Lingkungan Analisis

Analisis dataset dapat dilakukan menggunakan Python dengan beberapa library berikut:

- **Pandas:** membaca, membersihkan, dan mengolah dataset.
- **NumPy:** melakukan operasi numerik.
- **Matplotlib:** membuat visualisasi data.
- **Seaborn:** membantu eksplorasi dan visualisasi data.
- **Scikit-learn:** membangun dan mengevaluasi model Machine Learning.

Instalasi library:

```bash
pip install pandas numpy matplotlib seaborn scikit-learn
```

## 4. Memuat Dataset

Gunakan Pandas untuk membaca dataset berformat CSV.

```python
import pandas as pd

df = pd.read_csv("dataset_bersih_UMKM_Lapis_Labu.csv")

# Menampilkan lima baris pertama
print(df.head())

# Melihat informasi dataset
print(df.info())

# Melihat ukuran dataset
print(df.shape)
```

> **Catatan:** Sesuaikan nama file dengan nama dataset yang tersedia di repository. Jika nama file yang digunakan adalah `main_data.csv`, sesuaikan parameter pada `pd.read_csv()`.

## 5. Pemeriksaan dan Validasi Data

Sebelum melakukan analisis, lakukan pemeriksaan untuk memastikan data dapat digunakan.

### 5.1 Pemeriksaan Missing Values

```python
print(df.isnull().sum())
```

Pemeriksaan ini digunakan untuk mengetahui apakah terdapat nilai kosong pada setiap kolom.

### 5.2 Pemeriksaan Data Duplikat

```python
print("Jumlah duplikat:", df.duplicated().sum())
```

Pemeriksaan dilakukan untuk mengidentifikasi baris yang memiliki data duplikat.

### 5.3 Pemeriksaan Tipe Data

```python
print(df.dtypes)
```

Pastikan kolom tanggal menggunakan tipe data datetime.

```python
df["tanggal_nota"] = pd.to_datetime(
    df["tanggal_nota"],
    errors="coerce"
)
```

### 5.4 Pemeriksaan Nilai Transaksi

```python
print(df[["satuan_harga", "jumlah_barang", "subtotal", "total_harga"]].describe())
```

Pemeriksaan dilakukan untuk mengetahui rentang nilai harga, jumlah barang, subtotal, dan total transaksi.

## 6. Panduan Penggunaan Data untuk Analisis

Dataset dapat digunakan untuk menjawab beberapa pertanyaan bisnis berikut.

### 6.1 Analisis Pengeluaran Berdasarkan Kategori

Tujuan:
Mengetahui kategori pengeluaran yang memiliki kontribusi terbesar terhadap biaya operasional UMKM.

Kolom yang digunakan:
- `nama_kategori`
- `subtotal`

Contoh:

```python
pengeluaran_kategori = (
    df.groupby("nama_kategori")["subtotal"]
    .sum()
    .sort_values(ascending=False)
)

print(pengeluaran_kategori)
```

Visualisasi yang disarankan:
- Bar chart.
- Pie chart atau donut chart.

### 6.2 Analisis Pengeluaran Berdasarkan Waktu

Tujuan:
Mengetahui perubahan pengeluaran harian, mingguan, dan bulanan.

Kolom yang digunakan:
- `tanggal_nota`
- `id_pengeluaran`
- `total_harga`

Contoh agregasi total transaksi harian:

```python
transaksi = df.drop_duplicates(subset="id_pengeluaran").copy()

pengeluaran_harian = (
    transaksi.groupby("tanggal_nota")["total_harga"]
    .sum()
)

print(pengeluaran_harian)
```

Visualisasi yang disarankan:
- Line chart pengeluaran harian.
- Bar chart pengeluaran bulanan.
- Grafik perbandingan pengeluaran mingguan.

### 6.3 Identifikasi Anomali Pengeluaran

Tujuan:
Mengidentifikasi transaksi dengan nilai pengeluaran yang berbeda secara signifikan dibandingkan pola pengeluaran pada umumnya.

Kolom yang digunakan:
- `id_pengeluaran`
- `tanggal_nota`
- `total_harga`

Metode yang dapat digunakan:
- Z-Score.
- Mean + 2 Standard Deviation.

Contoh menggunakan Z-Score:

```python
from scipy.stats import zscore

transaksi = df.drop_duplicates(subset="id_pengeluaran").copy()

transaksi["z_score"] = zscore(
    transaksi["total_harga"],
    nan_policy="omit"
)

anomali = transaksi[
    transaksi["z_score"].abs() > 2
]

print(anomali)
```

Hasil identifikasi anomali perlu diperiksa kembali. Nilai pengeluaran yang tinggi belum tentu merupakan kesalahan pencatatan karena dapat disebabkan oleh pembelian dalam jumlah besar atau kebutuhan operasional tertentu.

### 6.4 Analisis Tren Harga Barang

Tujuan:
Memantau perubahan harga barang atau bahan baku dari waktu ke waktu.

Kolom yang digunakan:
- `nama_barang`
- `tanggal_nota`
- `satuan_harga`

Contoh:

```python
tren_harga = (
    df.groupby(["nama_barang", "tanggal_nota"])["satuan_harga"]
    .mean()
    .reset_index()
)

print(tren_harga.head())
```

Analisis ini dapat dikembangkan menggunakan model regresi untuk mempelajari pola perubahan harga.

Model yang dapat dibandingkan:
- Linear Regression.
- Random Forest Regressor.

Evaluasi model dapat menggunakan:
- MAE (Mean Absolute Error).
- RMSE (Root Mean Squared Error).
- R² Score.

## 7. Hal yang Perlu Diperhatikan dalam Pengolahan Data

Beberapa hal berikut perlu diperhatikan agar hasil analisis tidak menghasilkan perhitungan yang keliru.

### 7.1 Perbedaan Detail Pengeluaran dan Transaksi

Satu transaksi dapat memiliki beberapa detail barang. Oleh karena itu, satu nilai `id_pengeluaran` dapat muncul pada lebih dari satu baris.

Contoh:

| id_pengeluaran | nama_barang | subtotal | total_harga |
|---|---|---:|---:|
| TRX001 | Tepung | 50.000 | 100.000 |
| TRX001 | Gula | 50.000 | 100.000 |

Pada contoh tersebut, `total_harga` merupakan total satu transaksi, bukan total untuk setiap detail barang.

Dengan demikian:
- Gunakan `subtotal` untuk menghitung pengeluaran berdasarkan detail barang atau kategori.
- Gunakan satu baris untuk setiap `id_pengeluaran` ketika menghitung total transaksi menggunakan `total_harga`.
- Hindari menjumlahkan seluruh nilai `total_harga` secara langsung dari data detail karena dapat menyebabkan penghitungan ganda.

### 7.2 Perbedaan Data Primer dan Dummy

Gunakan kolom `sumber_data` untuk memisahkan data aktual dan data simulasi.

Contoh:

```python
data_primer = df[
    df["sumber_data"] == "primer"
]

data_dummy = df[
    df["sumber_data"] == "dummy"
]
```

Data dummy dapat digunakan untuk pengujian fitur dan visualisasi. Namun, data tersebut tidak boleh dianggap sebagai bukti kondisi keuangan aktual UMKM.

### 7.3 Konsistensi Periode Waktu

Pastikan format tanggal telah seragam sebelum melakukan analisis berdasarkan waktu.

Jika menggunakan fitur minggu, tentukan definisi minggu yang digunakan. Misalnya, `minggu_ke` berdasarkan standar ISO dan `minggu_ke_bulan_ini` berdasarkan pembagian hari dalam bulan.

Kedua fitur tersebut memiliki definisi yang berbeda sehingga tidak boleh diperlakukan sebagai variabel yang sama.

## 8. Pemanfaatan Data pada Dashboard

Hasil pengolahan dataset dapat dimanfaatkan untuk membangun dashboard analisis pengeluaran operasional.

Komponen dashboard yang disarankan:

| Komponen | Informasi yang Ditampilkan |
|---|---|
| Total Pengeluaran | Total pengeluaran dalam periode yang dipilih. |
| Jumlah Transaksi | Banyaknya transaksi pengeluaran. |
| Kategori Terbesar | Kategori dengan total pengeluaran tertinggi. |
| Grafik Pengeluaran | Perubahan pengeluaran berdasarkan waktu. |
| Distribusi Kategori | Perbandingan pengeluaran antar kategori. |
| Anomali Pengeluaran | Transaksi yang terindikasi memiliki nilai tidak biasa. |
| Tren Harga Barang | Perubahan harga barang atau bahan baku. |

Dashboard dapat menyediakan filter berdasarkan:
- Rentang tanggal.
- Bulan.
- Kategori pengeluaran.
- Nama barang.
- Sumber data.

Hasil visualisasi dapat diintegrasikan ke dalam sistem utama agar pemilik UMKM dapat memantau kondisi pengeluaran secara lebih mudah.

## 9. Panduan Penggunaan untuk Pengembangan Machine Learning

Dataset dapat digunakan sebagai dasar pengembangan model Machine Learning sesuai kebutuhan analisis.

### 9.1 Prediksi Pengeluaran

Tujuan:
Mempelajari pola pengeluaran berdasarkan data historis untuk memperkirakan pengeluaran pada periode berikutnya.

Variabel yang dapat dipertimbangkan:
- Tanggal transaksi.
- Kategori pengeluaran.
- Total pengeluaran harian atau mingguan.
- Riwayat pengeluaran sebelumnya.

Model yang dapat dieksplorasi:
- Linear Regression.
- Random Forest Regressor.

### 9.2 Prediksi Tren Harga Bahan Baku

Tujuan:
Mempelajari perubahan harga bahan baku berdasarkan riwayat transaksi.

Variabel yang dapat dipertimbangkan:
- Nama barang.
- Tanggal pembelian.
- Harga satuan.
- Riwayat perubahan harga.

Prediksi perlu dilakukan secara terpisah untuk setiap barang karena masing-masing bahan baku memiliki pola perubahan harga yang berbeda.

### 9.3 Evaluasi Model

Gunakan metrik evaluasi yang sesuai dengan jenis permasalahan.

| Metrik | Kegunaan |
|---|---|
| MAE | Mengukur rata-rata selisih absolut antara prediksi dan nilai aktual. |
| RMSE | Mengukur kesalahan prediksi dengan memberikan penalti lebih besar pada kesalahan yang tinggi. |
| R² Score | Mengukur kemampuan model dalam menjelaskan variasi data. |

Pengembangan model perlu mempertimbangkan jumlah data, kualitas data, dan ketersediaan riwayat transaksi yang memadai. Jika data historis belum mencukupi, hasil prediksi sebaiknya diperlakukan sebagai eksperimen, bukan dasar keputusan operasional.

## 10. Batasan Penggunaan Dataset

Dalam menggunakan dataset, terdapat beberapa batasan yang perlu diperhatikan:

1. Dataset hanya berfokus pada pencatatan pengeluaran operasional UMKM.
2. Dataset tidak mencakup pencatatan penjualan, stok barang, atau perhitungan laba rugi secara menyeluruh.
3. Data dummy tidak dapat digunakan untuk menggambarkan kondisi keuangan aktual UMKM.
4. Hasil analisis bergantung pada kelengkapan dan konsistensi data yang tersedia.
5. Hasil identifikasi anomali tidak secara otomatis menunjukkan kesalahan pencatatan.
6. Prediksi Machine Learning merupakan estimasi berdasarkan pola historis dan bukan jaminan kondisi pengeluaran pada masa mendatang.

## 11. Kesimpulan

Dataset pengeluaran operasional UMKM Lapis Labu Samarinda dapat dimanfaatkan untuk mendukung analisis pengeluaran berdasarkan kategori, waktu, transaksi, dan perubahan harga barang.

Melalui proses pengolahan data yang tepat, dataset dapat menjadi dasar pengembangan dashboard visualisasi dan eksplorasi Machine Learning. Dengan demikian, informasi pengeluaran dapat disajikan secara lebih terstruktur untuk membantu pemilik UMKM melakukan pemantauan dan pengambilan keputusan operasional.