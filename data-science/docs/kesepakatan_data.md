# Kesepakatan Skema & Format Data | UMKM Lapis Labu Samarinda

Dokumen ini merupakan kesepakatan resmi lintas tim (**Data Analyst**, **Machine Learning**, **Gen AI**, dan **Full-Stack Developer**) mengenai struktur database, penamaan kolom, format nilai, penggunaan serta keterbatasan data *dummy*, dan aturan validasi data pengeluaran operasional **UMKM Lapis Labu Samarinda**.

## 1. Struktur Tabel Database Utama

Sistem pencatatan pengeluaran Lapis Labu menggunakan 5 entitas tabel relasional utama (selaras dengan [Data Dictionary](./data_dictionary.md)):

### A. Tabel `pengeluaran` (Tabel Induk Transaksi)

Menyimpan informasi utama setiap nota/struk belanja operasional.

- `id` *(Primary Key)*: ID unik transaksi nota (contoh: `LLP-255`).
- `id_user` *(Foreign Key)*: Referensi ke `user.id` (pengguna yang mencatat transaksi).
- `total_harga`: Total nominal keseluruhan dalam satu nota (Rupiah).
- `tanggal_nota`: Tanggal transaksi sesuai yang tertera pada nota (`YYYY-MM-DD`).
- `lampiran`: Nama berkas atau URL foto nota hasil unggahan atau pindai OCR.
- `catatan`: Keterangan tambahan opsional dari pencatat.
- `nama_toko`: Nama toko, pasar, atau pemasok tempat pembelian.

### B. Tabel `detail_pengeluaran` (Tabel Penghubung)

Menghubungkan satu nota transaksi dengan banyak item barang yang dibeli.

- `id` *(Primary Key)*: ID unik baris detail transaksi (contoh: `DTL-0001`).
- `id_pengeluaran` *(Foreign Key)*: Referensi ke `pengeluaran.id`.
- `id_produk` *(Foreign Key)*: Referensi ke `produk.id`.

### C. Tabel `produk` (Rincian Item Belanja)

Menyimpan detail kuantitas dan harga satuan dari masing-masing item belanja.

- `id` *(Primary Key)*: ID unik item produk (contoh: `PRD-133`).
- `id_kategori` *(Foreign Key)*: Referensi ke `kategori_barang.id`.
- `nama_barang`: Nama barang/bahan yang dibeli (terstandarisasi).
- `satuan_harga`: Harga beli per satu satuan barang (`>= 0`).
- `jumlah_barang`: Kuantitas atau volume barang yang dibeli (`> 0`, mendukung desimal).
- `subtotal`: Hasil perkalian `satuan_harga * jumlah_barang`.

### D. Tabel `kategori_barang` (Master Kategori)

Mengelompokkan jenis pengeluaran operasional UMKM menjadi 4 kategori baku:

- `KAT-001` — **Bahan Baku** (contoh: labu kuning, telur ayam, tepung terigu, gula pasir, mentega, santan).
- `KAT-002` — **Kemasan** (contoh: kotak kue/dus, plastik mika, stiker label, tas hampers).
- `KAT-003` — **Operasional** (contoh: gas LPG, token listrik, bensin pengiriman, air galon).
- `KAT-004` — **Lainnya** (pengeluaran insidental di luar tiga kategori utama di atas).

### E. Tabel `user` (Pengguna Aplikasi)

Menyimpan hak akses pengguna sistem (pemilik dan staf pencatat).

- `id` *(Primary Key)*: ID unik pengguna (contoh: `USR-001`).
- `nama`: Nama lengkap pengguna.
- `email`: Alamat email unik untuk autentikasi login.
- `status`: Status keaktifan akun (`Aktif` atau `Nonaktif`).
- `password`: Kata sandi terenkripsi (*bcrypt* hash).
- `role`: Peran pengguna (`Owner` atau `Admin`).

## 2. Kebijakan Data Primer, Data Dummy, & Keterbatasannya

1. **Prioritas Data Primer:** Data primer yang diperoleh langsung dari catatan transaksi dan nota pembelian riil UMKM Lapis Labu Samarinda diprioritaskan sebagai acuan utama struktur barang, rentang harga, dan pola belanja.
2. **Penggunaan Data Dummy:** Karena jumlah catatan historis primer belum mencukupi untuk eksplorasi tren multi-bulan dan pelatihan model, ditambahkan data pelengkap (*dummy*) terstruktur yang disusun mengikuti karakteristik data asli.
3. **Pelabelan Wajib (`sumber_data`):** Setiap baris pada dataset wajib memiliki label `sumber_data` (`primer umkm` untuk data riil UMKM atau `dummy` untuk data pelengkap) agar tim dapat memfilter atau mengaudit sumber data kapan saja.
4. **Keterbatasan Penggunaan:** Pola fluktuasi dan nilai evaluasi model pada periode awal masih dipengaruhi oleh porsi data *dummy* serta keberadaan *outlier* ekstrem. Seiring bertambahnya pencatatan transaksi riil di database produksi, kalibrasi ambang batas anomali dan pelatihan ulang model perlu dilakukan menggunakan data riil UMKM.

## 3. Kesepakatan Format Data & Aturan Validasi

Seluruh alur pertukaran data (ekspor CSV, input manual, hasil pindai OCR Gen AI, hingga pelatihan model ML) wajib mematuhi aturan berikut:

| Aturan | Ketentuan Standar | Contoh Benar | Contoh Salah (Ditolak/Dibersihkan) |
|---|---|---|---|
| **Format Tanggal** | ISO 8601 (`YYYY-MM-DD`) | `2026-11-13` | `13/11/26`, `13 Nov 2026` |
| **Format Nominal** | Numerik murni (`Integer`/`Float`), tanpa simbol mata uang atau pemisah ribuan | `32000` | `Rp 32.000`, `32,000.00` |
| **Validasi Nilai** | `satuan_harga >= 0`, `jumlah_barang > 0`, dan `subtotal == satuan_harga * jumlah_barang` untuk data baru tanpa diskon | `32000 * 2 = 64000` | `-5000`, jumlah barang `0`, atau selisih perkalian tanpa keterangan |
| **Penamaan Barang** | *Title Case* konsisten tanpa singkatan ambigu agar mudah dilacak tren inflasinya | `Telur Ayam`, `Tepung Terigu` | `tlr ayam`, `TEPUNG`, `telur` |
| **Label Sumber Dataset** | Wajib mencantumkan kolom `sumber_data` pada dataset analisis | `primer umkm` atau `dummy` | Kosong / `NULL` |

> Dataset historis memiliki dua pengecualian subtotal yang dicatat di [Pemeriksaan Ketepatan Data](./ketepatan_data.md). Pertahankan nominal nota asli dan catat alasan selisih bila diketahui.

## 4. Kesepakatan Integrasi Antar-Divisi

1. **Data Analyst ke Full-Stack & Streamlit:** Menyediakan agregasi rekapitulasi kategori, tren pengeluaran mingguan, serta identifikasi hari dengan rata-rata pengeluaran tertinggi untuk ditampilkan pada halaman **Beranda** (terhubung ke database PostgreSQL Supabase via `DATABASE_URL`) dan **Laporan**.
2. **Data Analyst ke Machine Learning:** Menyediakan `dataset_bersih_UMKM_Lapis_Labu.csv` (`1.000` baris × `24` kolom) sebagai basis perhitungan ambang batas anomali (*Z-Score*: $\text{Mean} + 2 \times \text{SD}$) dan pelatihan model prediksi pengeluaran.
3. **Data Analyst ke Gen AI:** Menyediakan daftar kamus nama barang & kategori baku sebagai acuan *mapping* hasil pembacaan struk (OCR) dan konteks narasi rekomendasi penghematan bagi pemilik UMKM.
