# Pemeriksaan Ketepatan Data & Hasil Analisis | UMKM Lapis Labu Samarinda

Dokumen ini mencatat pemeriksaan yang dilakukan pada data dan hasil analisis sebelum dipakai dalam solusi akhir (dashboard, aplikasi web, dan modul Gen AI). Aturan validasi mengacu pada [Kesepakatan Data](./kesepakatan_data.md) dan kolom mengacu pada [Data Dictionary](./data_dictionary.md).

- **Data yang diperiksa:** `data-analysis/data/processed/dataset_bersih_UMKM_Lapis_Labu.csv` (1.000 baris × 24 kolom, periode 1 Agustus – 30 November 2026).
- **Cara pemeriksaan:** notebook `data-analysis` (bagian *Assessing Data*) dan pengecekan ulang dengan skrip Python (pandas) pada dataset bersih.

## 1. Pemeriksaan Kualitas Data

| No | Pemeriksaan | Aturan | Hasil | Status |
|---|---|---|---|---|
| 1 | Jumlah baris dan kolom | 1.000 baris × 24 kolom | 1.000 × 24 | Sesuai |
| 2 | Nilai kosong (*missing values*) | 0 | 0 di semua kolom | Sesuai |
| 3 | Baris duplikat | 0 | 0 baris duplikat, `id_detail` unik semua | Sesuai |
| 4 | Format tanggal | `YYYY-MM-DD`, bisa dibaca sebagai tanggal | Semua valid, rentang 2026-08-01 s/d 2026-11-30 | Sesuai |
| 5 | Nilai harga dan jumlah | `satuan_harga >= 0`, `jumlah_barang > 0` | Tidak ada nilai negatif atau nol | Sesuai |
| 6 | Kategori baku | 4 kategori (Bahan Baku, Kemasan, Operasional, Lainnya) | Hanya 4 kategori itu (600 / 187 / 144 / 69 baris) | Sesuai |
| 7 | Konsistensi produk | 1 `id_produk` = 1 nama barang dan 1 kategori | Konsisten | Sesuai |
| 8 | Total nota | `total_harga` = jumlah `subtotal` semua item dalam satu nota | Cocok pada 653 dari 653 nota | Sesuai |
| 9 | Kolom waktu turunan | `bulan` dan `minggu_ke` sesuai `tanggal_nota` | Cocok di semua baris | Sesuai |
| 10 | Label sumber data | Setiap baris punya `sumber_data` | Terisi semua: 955 `dummy`, 45 `primer umkm` | Sesuai |
| 11 | Rumus subtotal | `subtotal = satuan_harga × jumlah_barang` | Cocok di 998 baris, **2 baris selisih** (lihat bagian 2) | Ada catatan |

## 2. Temuan: 2 Baris dengan Selisih Subtotal

| `id_detail` | Barang | `satuan_harga` × `jumlah_barang` | `subtotal` tercatat | Selisih |
|---|---|---|---|---|
| DTL-0322 | Proc Cheddar Premium 8x2 KG (4 Dos) | 3.893.908 | 3.567.990 | 325.918 |
| DTL-0885 | Sosis Solo Beku (Pak) | 351.008 | 351.000 | 8 |

- Selisih DTL-0885 sangat kecil (Rp 8), kemungkinan akibat pembulatan.
- Selisih DTL-0322 sekitar 8%, kemungkinan akibat diskon atau potongan harga pada nota.
- Kedua baris **tidak dihapus** karena nilai `subtotal` mengikuti nominal yang tercatat pada nota dan analisis memakai kolom `subtotal`. Keduanya dicatat sebagai pengecualian yang diketahui (0,2% dari data) dan berdampak sangat kecil pada hasil analisis.

## 3. Pemeriksaan Konsistensi Hasil Analisis

Angka utama pada notebook dihitung ulang dari dataset bersih dan dicocokkan dengan dokumen dan dashboard.

| Hasil analisis | Nilai di notebook / dokumen | Hasil hitung ulang | Status |
|---|---|---|---|
| Total pengeluaran semua kategori | Rp 340.220.270 | Rp 340.220.270 | Sesuai |
| Kategori terbesar | Bahan Baku, Rp 227.067.770 (67%) | Rp 227.067.770 (66,7%) | Sesuai |
| Kemasan | Rp 62.196.500 (18%) | Rp 62.196.500 (18,3%) | Sesuai |
| Operasional | Rp 32.696.000 (10%) | Rp 32.696.000 (9,6%) | Sesuai |
| Lainnya | Rp 18.260.000 (5%) | Rp 18.260.000 (5,4%) | Sesuai |
| Minggu pengeluaran tertinggi | Minggu ke-47, Rp 30.653.070 | Minggu ke-47, Rp 30.653.070 | Sesuai |
| Hari dengan rata-rata tertinggi | Jumat, Rp 443.696 per item | Jumat, Rp 443.696 | Sesuai |

Catatan: analisis nominal memakai kolom `subtotal` (per item), bukan `total_harga`, agar nota yang berisi banyak barang tidak terhitung ganda.

## 4. Pemeriksaan Model Prediksi

- Data dibagi 80% latih dan 20% uji secara berurutan waktu tanpa pengacakan.
- Fitur `rata_pengeluaran_sebelumnya` memakai `shift(1)` sehingga hanya memakai transaksi sebelumnya.
- Model dievaluasi pada data uji dengan MAE, RMSE, dan R². Nilai R² model masih mendekati nol atau negatif, jadi prediksi dipakai sebagai gambaran awal, bukan acuan keputusan utama.

## 5. Keterbatasan

- Data primer hanya 45 dari 1.000 baris (4,5%). Sisanya data *dummy* yang dibuat mengikuti karakter data asli, sehingga pola tren dan performa model perlu diperiksa ulang setelah data riil bertambah.
- Ada transaksi bernominal sangat besar (hingga Rp 5.000.000 per item pada data uji) yang memengaruhi error model.
- Pengecekan dilakukan pada data CSV. Data di database produksi sebaiknya diperiksa dengan aturan yang sama secara berkala.

## 6. Kesimpulan

Dataset bersih lolos 10 dari 11 pemeriksaan utama tanpa masalah, dengan 1 catatan (2 baris selisih subtotal) yang sudah dijelaskan. Angka-angka utama pada analisis sudah dihitung ulang dan sesuai dengan yang ditampilkan di notebook dan dashboard, sehingga data dan hasil analisis layak dipakai pada solusi akhir dengan memperhatikan keterbatasan di atas.