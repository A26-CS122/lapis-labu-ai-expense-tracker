# Data Dictionary
## Proyek Analisis Data UMKM Lapis Labu Samarinda

## 1. Deskripsi Dataset

Data Dictionary merupakan dokumentasi yang menjelaskan struktur, definisi, tipe data, relasi, dan aturan validasi data yang digunakan dalam proyek analisis pengeluaran operasional UMKM Lapis Labu Samarinda.

Dataset digunakan untuk mendukung analisis pengeluaran operasional selama periode **Agustus–November 2026**, termasuk analisis kategori pengeluaran, tren pengeluaran, identifikasi anomali transaksi, dan pemantauan perubahan harga bahan baku.

Dataset merupakan gabungan dari:
1. **Data Primer:** Data pengeluaran yang diperoleh dari UMKM Lapis Labu Samarinda melalui dokumentasi nota dan informasi transaksi.
2. **Data Dummy:** Data simulasi yang dibuat untuk melengkapi kebutuhan pengembangan, pengujian sistem, dan analisis data.

Data primer dan dummy dibedakan melalui kolom `sumber_data`.

## 2. Sumber Data

| Informasi | Keterangan |
|---|---|
| Nama Dataset | Dataset UMKM Lapis Labu Samarinda |
| Periode Data | Agustus–November 2026 |
| Format Dataset | CSV |
| Nama File Sumber | `dataset_UMKM_Lapis_Labu.csv` |
| Nama File Hasil Cleaning | `dataset_bersih_UMKM_Lapis_Labu.csv` |
| Jumlah Data pada Contoh Dataset | 1.000 baris |
| Sumber Data | Data Primer UMKM dan Data Dummy Terskenario |

**Dokumentasi Data Dictionary:**  
Struktur tabel dan definisi kolom mengacu pada spreadsheet Data Dictionary yang telah disepakati tim. Dapat dilihat pada link Spreadsheet berikut:

➡️https://docs.google.com/spreadsheets/d/16OFqvKPRIyniQ0lQPeXCm1Uk3cEYWzz0sWFYc_5Nq84/edit?usp=sharing

## 3. Struktur Dataset

Dataset utama disusun dari beberapa entitas yang saling berhubungan, yaitu:

1. `pengeluaran`
2. `detail_pengeluaran`
3. `kategori_barang`
4. `produk`
5. `user`

Dalam implementasi dataset CSV, informasi dari beberapa entitas tersebut digabungkan menjadi satu tabel agar lebih mudah digunakan untuk analisis menggunakan Python, Pandas, dan Streamlit.

### 3.1 Tabel `pengeluaran`

Tabel ini menyimpan informasi utama transaksi pengeluaran operasional.

| Nama Kolom | Tipe Data | Kunci | Wajib Diisi | Deskripsi | Contoh / Aturan Validasi |
|---|---|---|---|---|---|
| `id` | UUID/String | PK | Ya | ID unik untuk setiap transaksi pengeluaran. | Contoh: `LLP-001`. Tidak boleh kosong. |
| `id_user` | UUID/String | FK | Ya | Merujuk ke tabel `user` untuk mengetahui pengguna yang menginput transaksi. | Harus sesuai dengan ID pada tabel `user`. |
| `total_harga` | Integer/BigInt | - | Ya | Total nominal uang yang dikeluarkan dalam satu transaksi (Grand Total). | Angka bulat dan tidak boleh negatif. |
| `tanggal_nota` | Date | - | Ya | Tanggal transaksi pengeluaran sesuai nota atau input pengguna. | Format `YYYY-MM-DD`. |
| `lampiran` | String | - | Tidak | File foto nota yang diunggah ke cloud storage. | Dapat kosong jika nota hilang atau transaksi diinput manual. |
| `catatan` | Text | - | Tidak | Catatan tambahan atau ringkasan pembelian. | Contoh: Pembelian mendadak labu karena stok habis. |
| `nama_toko` | String | - | Tidak | Nama supplier atau tempat berbelanja. | Contoh: Toko Cahaya Tobaku. |

### 3.2 Tabel `detail_pengeluaran`

Tabel ini menyimpan rincian barang atau produk yang dibeli dalam setiap transaksi pengeluaran.

| Nama Kolom | Tipe Data | Kunci | Wajib Diisi | Deskripsi | Contoh / Aturan Validasi |
|---|---|---|---|---|---|
| `id` | UUID/String | PK | Ya | ID unik untuk setiap baris rincian barang yang dibeli. | Contoh: `DTL-001`. |
| `id_pengeluaran` | UUID/String | FK | Ya | Merujuk ke tabel induk `pengeluaran`. | Harus sesuai dengan ID transaksi pada tabel `pengeluaran`. |
| `id_produk` | UUID/String | FK | Ya | Merujuk ke tabel `produk` yang dibeli dalam transaksi tersebut. | Harus sesuai dengan ID pada tabel `produk`. |

### 3.3 Tabel `kategori_barang`

Tabel ini menyimpan klasifikasi kategori barang untuk membantu pengelompokan pengeluaran operasional.

| Nama Kolom | Tipe Data | Kunci | Wajib Diisi | Deskripsi | Contoh / Aturan Validasi |
|---|---|---|---|---|---|
| `id` | UUID/String | PK | Ya | ID unik untuk setiap kategori barang. | Contoh: `KAT-001`. |
| `nama_kategori` | String | - | Ya | Nama kelompok klasifikasi pengeluaran. | Pilihan: Bahan Baku, Kemasan, Operasional, Lainnya. |

Kategori yang digunakan:

| ID Kategori | Nama Kategori | Deskripsi |
|---|---|---|
| KAT-001 | Bahan Baku | Pengeluaran untuk pembelian bahan yang digunakan dalam proses produksi. |
| KAT-002 | Kemasan | Pengeluaran untuk pembelian kemasan produk. |
| KAT-003 | Operasional | Pengeluaran untuk kebutuhan operasional usaha. |
| KAT-004 | Lainnya | Pengeluaran yang tidak termasuk kategori lainnya. |

### 3.4 Tabel `produk`

Tabel ini menyimpan informasi barang atau jasa yang dibeli dalam transaksi pengeluaran.

| Nama Kolom | Tipe Data | Kunci | Wajib Diisi | Deskripsi | Contoh / Aturan Validasi |
|---|---|---|---|---|---|
| `id` | UUID/String | PK | Ya | ID unik untuk setiap master data barang atau produk. | Contoh: `PRD-001`. |
| `id_kategori` | UUID/String | FK | Ya | Merujuk ke klasifikasi pada tabel `kategori_barang`. | Harus sesuai dengan ID kategori yang tersedia. |
| `nama_barang` | String | - | Ya | Nama rincian barang atau jasa yang dibeli. | Contoh: Tepung Terigu Segitiga Biru 1kg. |
| `satuan_harga` | Integer | - | Ya | Harga untuk satu unit atau kuantitas barang. | Angka bulat. Contoh: 15000. |
| `jumlah_barang` | Integer/Float | - | Ya | Kuantitas atau jumlah barang yang dibeli. | Dapat berupa desimal, misalnya 2.5 kg. |
| `subtotal` | Integer/BigInt | - | Ya | Hasil perkalian antara harga satuan dan jumlah barang. | `satuan_harga × jumlah_barang`. |

### 3.5 Tabel `user`

Tabel ini menyimpan informasi pengguna yang menggunakan aplikasi.

| Nama Kolom | Tipe Data | Kunci | Wajib Diisi | Deskripsi | Contoh / Aturan Validasi |
|---|---|---|---|---|---|
| `id` | UUID/String | PK | Ya | ID unik untuk setiap akun pengguna sistem. | Contoh: `USR-001`. |
| `nama` | String | - | Ya | Nama lengkap staf atau pemilik yang menggunakan aplikasi. | Contoh: Rina. |
| `password` | String | - | Ya | Kata sandi akun yang disimpan dalam bentuk hash di backend. | Menggunakan Bcrypt hash, tidak boleh disimpan sebagai plain text. |
| `role` | String/Enum | - | Ya | Hak akses pengguna untuk membatasi fitur aplikasi. | Pilihan: Owner dan Admin. |

**Catatan:** Kolom `password` merupakan bagian dari struktur akun aplikasi dan tidak termasuk dalam dataset CSV untuk analisis pengeluaran.

## 4. Pemetaan Struktur Tabel ke Dataset CSV

Dataset CSV menggabungkan informasi dari beberapa tabel menjadi satu struktur datar (*flat table*).

Berikut pemetaan nama kolom pada dataset CSV terhadap entitas sumbernya.

| Kolom CSV | Entitas Sumber | Keterangan |
|---|---|---|
| `id_detail` | detail_pengeluaran | ID unik detail transaksi. |
| `id_pengeluaran` | pengeluaran | ID transaksi pengeluaran. |
| `tanggal_nota` | pengeluaran | Tanggal transaksi. |
| `id_user` | pengeluaran / user | ID pengguna yang melakukan pencatatan. |
| `nama_user` | user | Nama pengguna. |
| `role_user` | user | Peran pengguna. |
| `nama_toko` | pengeluaran | Nama toko atau supplier. |
| `id_kategori` | kategori_barang | ID kategori barang. |
| `nama_kategori` | kategori_barang | Nama kategori pengeluaran. |
| `id_produk` | detail_pengeluaran / produk | ID barang atau produk. |
| `nama_barang` | produk | Nama barang yang dibeli. |
| `satuan_harga` | produk | Harga satuan barang. |
| `jumlah_barang` | produk | Jumlah barang yang dibeli. |
| `subtotal` | produk | Total harga berdasarkan detail barang. |
| `total_harga` | pengeluaran | Total keseluruhan transaksi. |
| `lampiran` | pengeluaran | Nama file atau lokasi foto nota. |
| `catatan` | pengeluaran | Keterangan tambahan transaksi. |
| `sumber_data` | Metadata dataset | Penanda asal data primer atau dummy. |

## 5. Relasi Antar Tabel

Hubungan antarentitas dalam struktur dataset adalah sebagai berikut:

```text
user
  |
  | 1 : N
  |
pengeluaran
  |
  | 1 : N
  |
detail_pengeluaran
  |
  | N : 1
  |
produk
  |
  | N : 1
  |
kategori_barang
```

Penjelasan relasi:

1. **User → Pengeluaran:** Satu pengguna dapat mencatat banyak transaksi pengeluaran.
2. **Pengeluaran → Detail Pengeluaran:** Satu transaksi dapat memiliki beberapa rincian barang.
3. **Detail Pengeluaran → Produk:** Setiap rincian pengeluaran merujuk pada satu produk.
4. **Produk → Kategori Barang:** Setiap produk termasuk ke dalam satu kategori barang.

Relasi tersebut memungkinkan sistem menghubungkan informasi pengguna, transaksi, barang yang dibeli, dan kategori pengeluaran.

## 6. Aturan Validasi Data

Aturan validasi digunakan untuk menjaga konsistensi dan kualitas dataset sebelum digunakan dalam analisis maupun pemodelan.

| Kolom | Aturan Validasi |
|---|---|
| `id_detail` | Tidak boleh kosong dan harus unik untuk setiap detail transaksi. |
| `id_pengeluaran` | Tidak boleh kosong dan harus merujuk pada transaksi yang valid. |
| `tanggal_nota` | Harus menggunakan format tanggal yang valid (`YYYY-MM-DD`). |
| `id_user` | Harus sesuai dengan ID pengguna yang tersedia. |
| `nama_user` | Tidak boleh kosong. |
| `role_user` | Menggunakan nilai peran yang konsisten, yaitu Owner atau Admin. |
| `nama_toko` | Dapat kosong apabila informasi toko tidak tersedia. |
| `id_kategori` | Harus merujuk pada kategori yang tersedia. |
| `nama_kategori` | Menggunakan kategori Bahan Baku, Kemasan, Operasional, atau Lainnya. |
| `id_produk` | Harus merujuk pada produk yang valid. |
| `nama_barang` | Tidak boleh kosong. |
| `satuan_harga` | Berupa angka dan tidak boleh negatif. |
| `jumlah_barang` | Berupa angka positif. Dapat berupa desimal. |
| `subtotal` | Sesuai dengan hasil perkalian harga satuan dan jumlah barang. |
| `total_harga` | Berupa angka dan tidak boleh negatif. |
| `lampiran` | Dapat kosong apabila nota tidak tersedia atau transaksi dilakukan secara manual. |
| `catatan` | Bersifat opsional. |
| `sumber_data` | Harus menunjukkan asal data secara konsisten. |

## 7. Penjelasan Kolom Penting untuk Analisis

Beberapa kolom memiliki peran penting dalam proses Exploratory Data Analysis (EDA) dan pengembangan Machine Learning.

| Kolom | Pemanfaatan |
|---|---|
| `tanggal_nota` | Analisis pengeluaran berdasarkan waktu dan tren harga. |
| `nama_kategori` | Analisis distribusi dan komposisi pengeluaran. |
| `nama_barang` | Analisis barang yang sering dibeli dan pemantauan harga bahan baku. |
| `satuan_harga` | Analisis perubahan harga satuan barang. |
| `jumlah_barang` | Analisis kuantitas pembelian. |
| `subtotal` | Perhitungan pengeluaran berdasarkan detail barang. |
| `total_harga` | Perhitungan total nominal transaksi. |
| `id_pengeluaran` | Identifikasi transaksi dan proses agregasi. |
| `sumber_data` | Pemisahan data primer dan dummy. |

## 8. Data Primer dan Data Dummy

Dataset menggunakan dua sumber data yang perlu dibedakan dalam proses analisis.

### 8.1 Data Primer

Data primer merupakan data yang diperoleh langsung dari UMKM Lapis Labu Samarinda.

Sumber data meliputi:
- Dokumentasi nota pengeluaran UMKM.
- Informasi transaksi yang diberikan oleh pihak UMKM.
- Informasi barang, harga, dan kebutuhan operasional.

Dokumentasi nota digunakan sebagai sumber referensi untuk memahami dan memvalidasi informasi transaksi.

### 8.2 Data Dummy

Data dummy merupakan data simulasi yang dibuat untuk melengkapi kebutuhan pengembangan dan pengujian dataset.

Karakteristik data dummy:
- Mengikuti struktur kolom yang telah disepakati.
- Menggunakan kategori pengeluaran yang sesuai dengan kebutuhan UMKM.
- Memuat informasi tanggal, barang, harga satuan, jumlah, subtotal, dan total transaksi.
- Digunakan untuk pengujian proses analisis dan visualisasi.

Data dummy tidak merepresentasikan transaksi aktual UMKM sehingga tidak boleh digunakan sebagai satu-satunya dasar dalam menarik kesimpulan mengenai kondisi keuangan sebenarnya.

## 9. Catatan Penting Penggunaan Dataset

### 9.1 Perbedaan `subtotal` dan `total_harga`

Kolom `subtotal` dan `total_harga` memiliki fungsi yang berbeda.

- `subtotal`: Nilai pengeluaran untuk satu jenis barang dalam detail transaksi.
- `total_harga`: Total keseluruhan nominal pengeluaran dalam satu transaksi.

Satu transaksi dapat memiliki beberapa baris detail barang. Oleh karena itu, nilai `total_harga` dapat muncul berulang pada setiap baris dengan `id_pengeluaran` yang sama.

Contoh:

| id_pengeluaran | nama_barang | subtotal | total_harga |
|---|---|---:|---:|
| LLP-255 | Coklat Koin | 106.000 | 178.000 |
| LLP-255 | Stroberi | 72.000 | 178.000 |

Pada contoh tersebut:
- Total pengeluaran berdasarkan detail barang adalah Rp178.000.
- Total transaksi LLP-255 adalah Rp178.000, bukan Rp356.000.

**Aturan penggunaan:**
- Gunakan `subtotal` ketika menghitung pengeluaran berdasarkan barang atau kategori.
- Gunakan satu baris per `id_pengeluaran` ketika menghitung total transaksi menggunakan `total_harga`.
- Jangan menjumlahkan seluruh nilai `total_harga` pada setiap baris detail karena dapat menyebabkan penghitungan ganda (*double counting*).

### 9.2 Konsistensi Identitas Data

Setiap ID memiliki fungsi yang berbeda:
- `id_detail`: Identitas unik setiap rincian barang.
- `id_pengeluaran`: Identitas transaksi pengeluaran.
- `id_user`: Identitas pengguna.
- `id_kategori`: Identitas kategori barang.
- `id_produk`: Identitas barang atau produk.

ID tersebut digunakan untuk menjaga hubungan antarentitas dan menghindari kesalahan penggabungan data.

### 9.3 Konsistensi Sumber Data

Kolom `sumber_data` digunakan untuk membedakan data aktual dan data simulasi.

Pemisahan ini penting agar hasil analisis dapat diinterpretasikan secara tepat dan tidak menimbulkan kesimpulan yang keliru.

## 10. Referensi

Dokumentasi struktur dan definisi data mengacu pada:

**Data Dictionary Lapis Labu Samarinda**

Spreadsheet Data Dictionary yang digunakan sebagai referensi tim berjudul `Data_Dictionary_Lapis_Labu_Fix.xlsx`.

File dataset utama:
- `dataset_UMKM_Lapis_Labu.csv`

File dataset hasil pembersihan:
- `dataset_bersih_UMKM_Lapis_Labu.csv`

---

**Dokumen:** `data_dictionary.md`  
**Proyek:** Analisis Data UMKM Lapis Labu Samarinda  
**Periode Analisis:** Agustus–November 2026