# Streamlit Dashboard | Lapis Labu AI Expense Tracker

## Deskripsi Pengerjaan

Aplikasi ini merupakan dashboard analitik dan pemantauan pengeluaran operasional **UMKM Lapis Labu Samarinda** berbasis Streamlit yang dapat diakses di [https://dashboard-lapislabu.streamlit.app/](https://dashboard-lapislabu.streamlit.app/). Dashboard terhubung ke layanan data transaksi dan database untuk menyajikan metrik keuangan *real-time*, pantauan harga bahan baku rutin, grafik tren waktu, serta sistem peringatan dini (deteksi anomali), dan disematkan langsung ke halaman Beranda aplikasi Front-End React untuk peran `Owner`.

## Struktur Proyek `streamlit-app/`

| File | Isi |
|---|---|
| `dashboard.py` | Kode utama aplikasi Streamlit: koneksi sumber data, *auto-refresh*, kalkulasi KPI, pantauan harga rutin, grafik interaktif Plotly, deteksi anomali, serta komunikasi tema & navigasi dengan Front-End React. |
| `requirements.txt` | Daftar paket Python (`streamlit`, `streamlit-autorefresh`, `pandas`, `numpy`, `plotly`, `requests`, `python-dotenv`, `psycopg2-binary`). |
| `.streamlit/config.toml` | Konfigurasi server Streamlit (`headless = true`, `port = 8501`, pengaturan CORS dan XSRF untuk *embed*). |
| `README.md` | Dokumentasi teknis, konfigurasi environment, dan panduan menjalankan dashboard. |

## Fitur Utama Dashboard

1. **Koneksi Data & Sinkronisasi Real-Time:** Mengambil data transaksi aktif (menggabungkan dataset historis Agustus – November 2026 dengan transaksi baru dari back-end/database) dan menyegarkan tampilan otomatis setiap 5 detik (`AUTOREFRESH_MS=5000`).
2. **Pantauan Harga Bahan Baku Rutin:** Memantau konsistensi harga 25 item rutin dengan peringatan otomatis jika terjadi kenaikan harga **>10%**, dilengkapi 4 kartu pantauan bahan baku utama (*Tepung Terigu Segitiga Biru 1kg*, *Telur Ayam Ras*, *Gula Pasir Putih 1kg*, dan *Labu Kuning Segar*).
3. **Ringkasan KPI Pengeluaran:** Menampilkan kartu metrik pengeluaran Bulan Ini, Hari Ini, Minggu Ini, dan Total Transaksi Bulan Ini beserta kategori pengeluaran tertinggi (`Top: Bahan Baku`).
4. **Analitik Pengeluaran Interaktif:** Menyediakan filter periode waktu dan kategori (`Bahan Baku`, `Kemasan`, `Operasional`, `Lainnya`) yang terhubung ke grafik **Tren Mingguan** (*Line Chart*) dan **Rata-rata Harian Senin–Minggu** (*Bar Chart*).
5. **Sistem Peringatan Dini (Deteksi Anomali):** Menampilkan daftar temuan transaksi dengan nominal sangat tinggi secara otomatis lengkap dengan filter kategori temuan dan paginasi.
6. **Track Record Pengeluaran Terbaru:** Menampilkan daftar 5 transaksi terakhir yang masuk ke sistem beserta jumlah item, tanggal transaksi, nama toko/item, dan nominal rupiah, dengan tautan navigasi ke halaman `/laporan` di Front-End React.

## Tech Stack

| Teknologi | Fungsi |
|---|---|
| Streamlit & `streamlit-autorefresh` | Kerangka dashboard web interaktif dan penyegaran data berkala |
| Pandas & NumPy | Pengolahan data transaksi, agregasi KPI, dan deteksi anomali |
| Plotly | Visualisasi grafik interaktif tren mingguan dan rata-rata harian |
| `requests`, `psycopg2-binary`, `python-dotenv` | Koneksi ke REST API, PostgreSQL/Supabase, dan manajemen konfigurasi environment |

## Konfigurasi Environment (`.env` / Secrets)

Variabel lingkungan yang digunakan pada `dashboard.py`:

| Variabel | Bawaan | Fungsi |
|---|---|---|
| `API_BASE_URL` | `http://127.0.0.1:8000/api/v1` | Endpoint dasar layanan data transaksi. |
| `LAPORAN_PAGE_URL` | `http://localhost:5173/laporan` | URL tujuan navigasi halaman Laporan pada Front-End React (dipakai untuk `postMessage` & origin *embed*). |
| `AUTOREFRESH_MS` | `5000` | Interval penyegaran data otomatis dalam milidetik (`0` untuk menonaktifkan). |
| `SUPABASE_URL` | kosong | URL proyek Supabase untuk sumber data cadangan. |
| `SUPABASE_KEY` | kosong | Kunci akses database Supabase. |

## Cara Menjalankan Secara Lokal

```bash
pip install -r requirements.txt
streamlit run dashboard.py
```

Dashboard lokal akan berjalan pada `http://localhost:8501` sesuai pengaturan di `.streamlit/config.toml`.

## Deployment & Integrasi Full-Stack

- **URL Produksi:** [https://dashboard-lapislabu.streamlit.app/](https://dashboard-lapislabu.streamlit.app/) (dideploy di Streamlit Community Cloud).
- **Integrasi Front-End:** Disematkan (*embed*) ke komponen `StreamlitBeranda.jsx` pada aplikasi Front-End React dengan mengisi `VITE_DASHBOARD_URL=https://dashboard-lapislabu.streamlit.app/`.
