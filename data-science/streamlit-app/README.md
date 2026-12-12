# Streamlit Dashboard | Lapis Labu AI Expense Tracker

## Deskripsi Pengerjaan

Aplikasi ini merupakan dashboard analitik dan pemantauan pengeluaran operasional **UMKM Lapis Labu Samarinda** berbasis Streamlit yang dapat diakses di [https://dashboard-lapislabu.streamlit.app/](https://dashboard-lapislabu.streamlit.app/). Dashboard terhubung langsung ke **database PostgreSQL Supabase menggunakan `DATABASE_URL`** untuk menyajikan metrik keuangan *real-time*, pantauan harga bahan baku rutin, grafik tren waktu, serta sistem peringatan dini (deteksi anomali), dan disematkan langsung ke halaman Beranda aplikasi Front-End React untuk peran `Owner`.

## Struktur Proyek `streamlit-app/`

| File | Isi |
|---|---|
| `dashboard.py` | Kode utama aplikasi Streamlit: koneksi database PostgreSQL Supabase (`DATABASE_URL`), *auto-refresh*, kalkulasi KPI, pantauan harga rutin, grafik interaktif Plotly, deteksi anomali, serta komunikasi tema & navigasi dengan Front-End React. |
| `requirements.txt` | Daftar paket Python (`streamlit`, `streamlit-autorefresh`, `pandas`, `numpy`, `plotly`, `requests`, `python-dotenv`, `psycopg2-binary`). |
| `.streamlit/config.toml` | Konfigurasi server Streamlit (`headless = true`, `port = 8501`, pengaturan CORS dan XSRF untuk *embed*). |
| `README.md` | Dokumentasi teknis, konfigurasi environment, dan panduan menjalankan dashboard. |

## Fitur Utama Dashboard

1. **Koneksi Database Supabase (`DATABASE_URL`) & Sinkronisasi Real-Time:** Mengambil data transaksi aktif langsung dari database PostgreSQL Supabase melalui `psycopg2` (menggabungkan data historis dengan transaksi baru dari back-end) dan menyegarkan tampilan otomatis setiap 5 detik (`AUTOREFRESH_MS=5000`).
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
| `psycopg2-binary`, `python-dotenv`, `requests` | Koneksi utama ke database PostgreSQL Supabase (`DATABASE_URL`), manajemen environment, dan fallback API/REST |

## Konfigurasi Environment (`.env` / Secrets)

Variabel lingkungan yang digunakan pada `dashboard.py`:

| Variabel | Bawaan | Fungsi |
|---|---|---|
| `DATABASE_URL` | kosong (wajib di produksi) | Connection string PostgreSQL Supabase sebagai sumber data utama dashboard (`psycopg2`). |
| `LAPORAN_PAGE_URL` | `http://localhost:5173/laporan` | URL tujuan navigasi halaman Laporan pada Front-End React (dipakai untuk `postMessage` & origin *embed*). |
| `AUTOREFRESH_MS` | `5000` | Interval penyegaran data otomatis dalam milidetik (`0` untuk menonaktifkan). |
| `API_BASE_URL` | `http://127.0.0.1:8000/api/v1` | Endpoint cadangan layanan data transaksi apabila koneksi database tidak tersedia. |
| `SUPABASE_URL` | kosong | URL proyek Supabase untuk sumber data cadangan REST. |
| `SUPABASE_KEY` | kosong | Kunci akses Supabase untuk sumber data cadangan REST. |

## Cara Menjalankan Secara Lokal

```bash
pip install -r requirements.txt
streamlit run dashboard.py
```

Dashboard lokal akan berjalan pada `http://localhost:8501` sesuai pengaturan di `.streamlit/config.toml`.

## Checklist Implementasi Streamlit Dashboard

| # | Item | Status | Bukti |
|---|---|---|---|
| 1 | Pengembangan dasbor interaktif dengan Streamlit & visualisasi sesuai | ✅ | `dashboard.py` (Streamlit + Plotly) aktif di [https://dashboard-lapislabu.streamlit.app/](https://dashboard-lapislabu.streamlit.app/) |
| 2 | Indikator bisnis dan filter relevan | ✅ | Kartu KPI, `Top: Bahan Baku`, 4 kartu bahan baku utama, filter periode & kategori, serta panel anomali |
| 3 | Pembaruan data melalui koneksi ke sumber data | ✅ | Koneksi langsung ke database PostgreSQL Supabase via `DATABASE_URL` dengan *auto-refresh* 5 detik |
| 4 | Prioritas data primer UMKM & pelabelan data dummy | ✅ | Kolom `sumber_data` membedakan data primer UMKM dan data pelengkap |
| 5 | Integrasi dasbor ke aplikasi web bersama tim Full-stack | ✅ | Disematkan ke `StreamlitBeranda.jsx` pada Front-End React dengan sinkronisasi tema & navigasi `/laporan` |

## Deployment & Integrasi Full-Stack

- **URL Produksi:** [https://dashboard-lapislabu.streamlit.app/](https://dashboard-lapislabu.streamlit.app/) (dideploy di Streamlit Community Cloud).
- **Integrasi Front-End:** Disematkan (*embed*) ke komponen `StreamlitBeranda.jsx` pada aplikasi Front-End React dengan mengisi `VITE_DASHBOARD_URL=https://dashboard-lapislabu.streamlit.app/`.
