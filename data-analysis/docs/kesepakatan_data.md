# Kesepakatan Skema & Format Data — UMKM Lapis Labu Samarinda

Dokumen ini merupakan kesepakatan resmi lintas tim (**Data Analyst**, **Machine Learning**, **Gen AI**, dan **Full-Stack Developer**) mengenai struktur database, penamaan kolom, format nilai, serta aturan validasi data pengeluaran operasional UMKM Lapis Labu Samarinda.

---

## 1. Struktur Tabel Database Utama

Sistem pencatatan pengeluaran Lapis Labu menggunakan 5 entitas tabel relasional utama:

### A. Tabel `pengeluaran` (Tabel Induk Transaksi)
Menyimpan informasi utama setiap nota/struk belanja operasional.
* `id` *(Primary Key)*: ID unik transaksi nota.
* `id_user` *(Foreign Key)*: Referensi ke tabel `user` (kasir/pemilik yang mencatat transaksi).
* `total_harga`: Total nominal keseluruhan dalam satu nota (Rupiah).
* `tanggal_nota`: Tanggal transaksi sesuai yang tertera pada nota (`YYYY-MM-DD`).
* `lampiran`: Path/URL gambar foto nota hasil unggahan atau pindai OCR.
* `catatan`: Keterangan tambahan opsional dari pencatat.
* `nama_toko`: Nama toko, pasar, atau pemasok tempat pembelian.
* `sumber_barang`: Asal/sumber pengadaan barang.

### B. Tabel `detail_pengeluaran` (Tabel Penghubung)
Menghubungkan satu nota transaksi dengan banyak item barang yang dibeli.
* `id` *(Primary Key)*: ID unik baris detail transaksi.
* `id_pengeluaran` *(Foreign Key)*: Referensi ke `pengeluaran.id`.
* `id_produk` *(Foreign Key)*: Referensi ke `produk.id`.

### C. Tabel `produk` (Rincian Item Belanja)
Menyimpan detail kuantitas dan harga satuan dari masing-masing item belanja.
* `id` *(Primary Key)*: ID unik item produk.
* `id_kategori` *(Foreign Key)*: Referensi ke `kategori_barang.id`.
* `nama_barang`: Nama barang/bahan yang dibeli (terstandarisasi).
* `satuan_harga`: Harga beli per satu satuan barang (numerik positif).
* `jumlah_barang`: Kuantitas atau volume barang yang dibeli (numerik positif).
* `subtotal`: Hasil perkalian `satuan_harga * jumlah_barang`.

### D. Tabel `kategori_barang` (Master Kategori)
Mengelompokkan jenis pengeluaran operasional UMKM menjadi 4 kategori baku:
* `1` — **Bahan Baku** (Contoh: labu kuning, telur ayam, tepung terigu, gula pasir, mentega, santan).
* `2` — **Kemasan** (Contoh: kotak kue/dus, plastik mika, stiker label, tas hampers).
* `3` — **Operasional** (Contoh: gas LPG, token listrik, bensin pengiriman, air galon).
* `4` — **Lainnya** (Pengeluaran insidental di luar tiga kategori utama di atas).

### E. Tabel `user` (Pengguna Aplikasi)
Menyimpan hak akses pengguna sistem (pemilik dan staf pencatat).
* `id` *(Primary Key)*: ID unik pengguna.
* `nama`: Nama pengguna (Contoh: Ibu Oktifani, Mba Tina).
* `password`: Kata sandi terenkripsi.
* `role`: Peran pengguna (`Owner` / `Kasir` atau `Admin`).

---

## 2. Kesepakatan Format Data & Aturan Validasi

Seluruh alur pertukaran data (ekspor CSV, input manual, hasil pindai OCR Gen AI, hingga pelatihan model ML) wajib mematuhi aturan berikut:

| Aturan | Ketentuan Standar | Contoh Benar | Contoh Salah (Ditolak/Dibersihkan) |
| :--- | :--- | :--- | :--- |
| **Format Tanggal** | ISO 8601 (`YYYY-MM-DD`) | `2026-11-13` | `13/11/26`, `13 Nov 2026` |
| **Format Nominal** | Numerik murni (`Integer`/`Float`), tanpa simbol mata uang atau pemisah ribuan | `32000` | `Rp 32.000`, `32,000.00` |
| **Validasi Nilai** | `satuan_harga > 0`, `jumlah_barang > 0`, dan `subtotal == satuan_harga * jumlah_barang` | `32000 * 2 = 64000` | `-5000`, `0`, atau selisih perkalian |
| **Penamaan Barang** | *Title Case* konsisten tanpa singkatan ambigu agar mudah dilacak tren inflasinya | `Telur Ayam`, `Tepung Terigu` | `tlr ayam`, `TEPUNG`, `telur` |
| **Label Sumber Dataset** | Wajib mencantumkan kolom `sumber_data` pada dataset analisis | `UMKM_Primer` atau `Dummy` | Kosong / `NULL` |

---

## 3. Kesepakatan Integrasi Antar-Divisi

1. **Data Analyst ke Full-Stack & Streamlit:** Menyediakan agregasi rekapitulasi kategori, tren pengeluaran mingguan, serta identifikasi hari dengan rata-rata pengeluaran tertinggi untuk ditampilkan pada halaman **Beranda** dan **Laporan**.
2. **Data Analyst ke Machine Learning:** Menyediakan `dataset_bersih_UMKM_Lapis_Labu.csv` sebagai basis perhitungan ambang batas anomali (*Z-Score*: $\text{Mean} + 2 \times \text{SD}$) dan model regresi linear pemantau tren inflasi bahan baku.
3. **Data Analyst ke Gen AI:** Menyediakan daftar kamus nama barang & kategori baku sebagai acuan *mapping* hasil pembacaan struk (OCR) dan konteks narasi rekomendasi penghematan bagi pemilik UMKM.