# Data Dictionary & Skema Data | UMKM Lapis Labu Samarinda

Dokumen ini merinci struktur tabel database, aturan validasi data, serta kolom turunan hasil rekayasa fitur (*feature engineering*) yang digunakan pada tahapan **Data Analysis**, **Machine Learning**, dan **Streamlit Dashboard**.

## 1. Skema Tabel Utama

Berdasarkan Data Dictionary Tim A26-CS122, terdapat lima tabel relasional utama berikut. Tabel tambahan `ai_logs` mencatat riwayat layanan AI, sehingga skema aplikasi memiliki enam tabel. Lihat [Deployment](../../deploy/README.md) untuk rinciannya.

### A. Tabel `kategori_barang`

Menyimpan daftar kategori tetap pengeluaran operasional UMKM.

| Nama Kolom | Tipe Data | Kunci | Wajib Diisi | Deskripsi & Aturan Validasi |
|---|---|---|---|---|
| `id` | `VARCHAR(50)` | PK | Ya | ID unik kategori (contoh: `KAT-001`). |
| `nama_kategori` | `VARCHAR(50)` | UNIQUE | Ya | Pilihan tetap: `Bahan Baku`, `Kemasan`, `Operasional`, `Lainnya`. |

### B. Tabel `produk`

Menyimpan master rincian barang atau jasa yang dibeli pada transaksi.

| Nama Kolom | Tipe Data | Kunci | Wajib Diisi | Deskripsi & Aturan Validasi |
|---|---|---|---|---|
| `id` | `VARCHAR(50)` | PK | Ya | ID unik item produk (contoh: `PRD-133`). |
| `id_kategori` | `VARCHAR(50)` | FK | Ya | Merujuk ke `kategori_barang(id)`. |
| `nama_barang` | `VARCHAR(150)` | - | Ya | Nama barang/jasa (contoh: `Tepung Terigu Segitiga Biru 1kg`). |
| `satuan_harga` | `INTEGER` | - | Ya | Harga satuan per unit (`>= 0`). |
| `jumlah_barang` | `NUMERIC(10,2)` | - | Ya | Kuantitas pembelian (`> 0`, mendukung desimal). |
| `subtotal` | `BIGINT` | - | Ya | Hasil perkalian `satuan_harga` × `jumlah_barang` (`>= 0`). Dua pengecualian historis dicatat di [Pemeriksaan Ketepatan Data](./ketepatan_data.md). |

### C. Tabel `pengeluaran`

Menyimpan data induk nota transaksi pengeluaran.

| Nama Kolom | Tipe Data | Kunci | Wajib Diisi | Deskripsi & Aturan Validasi |
|---|---|---|---|---|
| `id` | `VARCHAR(50)` | PK | Ya | ID unik nota pengeluaran (contoh: `LLP-255`). |
| `id_user` | `VARCHAR(50)` | FK | Ya | Merujuk ke `user(id)` sebagai penginput transaksi. |
| `total_harga` | `BIGINT` | - | Ya | Total nominal keseluruhan dalam satu nota (`>= 0`). |
| `tanggal_nota` | `DATE` | - | Ya | Tanggal transaksi format `YYYY-MM-DD`. |
| `lampiran` | `VARCHAR(500)` | - | Tidak | Nama file atau URL foto nota yang diunggah. |
| `catatan` | `TEXT` | - | Tidak | Keterangan tambahan transaksi. |
| `nama_toko` | `VARCHAR(150)` | - | Tidak | Nama toko atau *supplier* tempat berbelanja. |

### D. Tabel `detail_pengeluaran`

Tabel penghubung antara nota induk (`pengeluaran`) dan daftar barang (`produk`).

| Nama Kolom | Tipe Data | Kunci | Wajib Diisi | Deskripsi & Aturan Validasi |
|---|---|---|---|---|
| `id` | `VARCHAR(50)` | PK | Ya | ID unik baris rincian item (contoh: `DTL-0001`). |
| `id_pengeluaran` | `VARCHAR(50)` | FK | Ya | Merujuk ke `pengeluaran(id)`. |
| `id_produk` | `VARCHAR(50)` | FK | Ya | Merujuk ke `produk(id)`. |

### E. Tabel `user`

Menyimpan data akun pemilik dan staf admin yang mengoperasikan sistem.

| Nama Kolom | Tipe Data | Kunci | Wajib Diisi | Deskripsi & Aturan Validasi |
|---|---|---|---|---|
| `id` | `VARCHAR(50)` | PK | Ya | ID unik pengguna (contoh: `USR-001`). |
| `nama` | `VARCHAR(100)` | - | Ya | Nama lengkap pemilik atau staf admin. |
| `email` | `VARCHAR(100)` | UNIQUE | Ya | Alamat email aktif untuk login. |
| `status` | `VARCHAR(10)` | - | Ya | Status keaktifan akun (`Aktif` atau `Nonaktif`). |
| `password` | `VARCHAR(255)` | - | Ya | Kata sandi terenkripsi (*bcrypt* hash). |
| `role` | `VARCHAR(10)` | - | Ya | Hak akses sistem (`Owner` atau `Admin`). |

## 2. Skema Dataset Gabungan & Kolom Tambahan (24 Kolom)

Pada tahap penggabungan data (`dataset_UMKM_Lapis_Labu.csv`, `18` kolom awal) dan pembersihan data (`dataset_bersih_UMKM_Lapis_Labu.csv`), dilakukan denormalisasi tabel transaksi serta penambahan **6 kolom dimensi waktu** sehingga dataset bersih memiliki total **24 kolom**.

**18 Kolom Awal:** `id_detail`, `id_pengeluaran`, `tanggal_nota`, `id_user`, `nama_user`, `role_user`, `nama_toko`, `id_kategori`, `nama_kategori`, `id_produk`, `nama_barang`, `satuan_harga`, `jumlah_barang`, `subtotal`, `total_harga`, `lampiran`, `catatan`, `sumber_data`.

**6 Kolom Tambahan (*Feature Engineering*):**

| Nama Kolom | Tipe Data | Deskripsi & Sumber Pembentukan |
|---|---|---|
| `bulan` | `Integer` | Nomor bulan dari `tanggal_nota` (nilai `8` s/d `11` untuk Agustus – November 2026). |
| `minggu_ke` | `Integer` | Nomor minggu kalender ISO dari `tanggal_nota` (nilai `31` s/d `49`). |
| `nama_hari` | `Category (String)` | Nama hari dalam Bahasa Indonesia berurutan (`Senin` hingga `Minggu`). |
| `minggu_ke_bulan_ini` | `Integer` | Urutan minggu di dalam bulan berjalan (contoh: `1` s/d `5`). |
| `label_bulan` | `String` | Singkatan nama bulan dalam Bahasa Indonesia (contoh: `Agt`, `Sep`, `Okt`, `Nov`). |
| `label_mingguan` | `String` | Label gabungan minggu dan bulan untuk sumbu grafik (contoh: `M1 Agt`). |

## Handover ke Modul Terkait

1. **Data Analysis & Machine Learning:** Referensi standar penamaan 24 kolom dan tipe data untuk pemrosesan fitur.
2. **Streamlit Dashboard:** Acuan pemetaan kolom saat menarik data dari database/API maupun file cadangan CSV.
