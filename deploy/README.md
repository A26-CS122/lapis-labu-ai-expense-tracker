# Deployment & Database | Lapis Labu AI Expense Tracker

## Deskripsi Pengerjaan

Direktori `deploy/` dan dokumen ini merangkum arsitektur *deployment* produksi, skema dan skrip SQL database **Supabase**, aset *seeding* (`dataset`, SQL, dan foto nota pada bucket `gambar_nota`), serta bukti implementasi **Full-Stack** untuk aplikasi pencatatan pengeluaran operasional **UMKM Lapis Labu Samarinda**.

Seluruh layanan dijalankan secara terpisah (*decoupled*) menggunakan platform *free tier*:

| Layanan | Platform | URL Produksi | Keterangan |
|---|---|---|---|
| **Front-End (React + Vite)** | Vercel | [lapis-labu-ai-expense-tracker.vercel.app](https://www.google.com/search?q=https%3A%2F%2Flapis-labu-ai-expense-tracker.vercel.app%2F) | Memanggil Back-End API (`/api/v1`) dan menyematkan Dashboard Streamlit |
| **Back-End (Express REST API)** | Railway | [lapislabu-backend-production.up.railway.app](https://www.google.com/search?q=https%3A%2F%2Flapislabu-backend-production.up.railway.app%2F) | Menangani autentikasi, CRUD, validasi Joi, akses ke Layanan AI, dan Database/Storage Supabase |
| **Layanan AI (FastAPI + Gemini)** | Railway | [fastapi-ai-production-lapislabu.up.railway.app](https://fastapi-ai-production-lapislabu.up.railway.app/) | OCR foto nota & klasifikasi kategori, dipanggil khusus lewat Back-End ([Swagger UI](https://www.google.com/search?q=https%3A%2F%2Ffastapi-ai-production-lapislabu.up.railway.app%2Fdocs)) |
| **Dashboard Analitik (Streamlit)** | Streamlit Community Cloud | [dashboard-lapislabu.streamlit.app](https://dashboard-lapislabu.streamlit.app/) | Terhubung langsung ke Database Supabase (`DATABASE_URL`) dan disematkan di Front-End Vercel |
| **Database & Storage** | Supabase | Rahasia (via `DATABASE_URL` & Service Key) | PostgreSQL (6 tabel utama) dan Supabase Storage bucket `gambar_nota` |

## Arsitektur Koneksi Antar-Layanan

- **Alur Aplikasi Utama:** `Front-End (Vercel)` ↔ `Back-End (Railway)` ↔ `Database & Storage (Supabase)`
- **Alur Kecerdasan Buatan (AI/OCR):** `Front-End (Vercel)` → `Back-End (Railway)` → `Layanan AI (Railway)` → hasil & log dicatat ke `ai_logs` di `Database (Supabase)`
- **Alur Dashboard Analitik (Data Science):** `Database (Supabase)` → `Dashboard Streamlit` → disematkan (*embed*) di `Front-End (Vercel)`

## Struktur Proyek `deploy/`

```text
deploy/
├── dataset/
│   ├── dataset_UMKM_Lapis_Labu.csv
│   └── dataset_bersih_UMKM_Lapis_Labu.csv
├── erd/
│   ├── ERD_lapis_labu_v1.png
│   └── erd_lapis_labu_v1.pgerd
├── seed_assets/
│   ├── Proyek_Seed_Data_UMKM_Lapis_Labu_Samarinda.ipynb
│   └── gambar_nota/
│       └── (20 foto nota .jpg)
└── sql/
    ├── 001_ lapis_labu_schema.sql
    ├── 002_seed_user.sql
    └── 003_seed_pengeluaran.sql
```

### Rincian Isi `deploy/`

| Lokasi | Isi |
|---|---|
| `dataset/` | Dataset mentah (`18` kolom) dan dataset bersih (`24` kolom) yang dipakai sebagai basis *seeding* database produksi. |
| `erd/` | Diagram ERD `ERD_lapis_labu_v1.png` beserta berkas sumber pgAdmin ERD `erd_lapis_labu_v1.pgerd`. |
| `seed_assets/` | Notebook `Proyek_Seed_Data_UMKM_Lapis_Labu_Samarinda.ipynb` (generator SQL seed) dan folder `gambar_nota/` berisi 20 foto nota riil untuk bucket Supabase Storage `gambar_nota`. |
| `sql/` | Skrip SQL berurutan untuk inisialisasi skema (`001_ lapis_labu_schema.sql`), seed pengguna dengan *bcrypt* `pgcrypto` (`002_seed_user.sql`), dan seed transaksi pengeluaran (`003_seed_pengeluaran.sql`). |

## Database & Storage (Supabase)

### Konfigurasi Koneksi & Storage

- **Database:** PostgreSQL di Supabase. Kredensial koneksi (`DATABASE_URL`) bersifat rahasia dan hanya disimpan pada *environment variables* server (Back-End Railway dan Streamlit Cloud), tidak pernah di-commit ke Git atau diekspos ke Front-End.
- **Penyimpanan Foto Nota:** Supabase Storage dengan nama bucket **`gambar_nota`**.

### Konvensi Prefix ID

| Tabel | Prefix ID | Contoh |
|---|---|---|
| `user` | `USR-` | `USR-001` |
| `pengeluaran` | `LLP-` | `LLP-255` |
| `detail_pengeluaran` | `DTL-` | `DTL-0001` |
| `produk` | `PRD-` | `PRD-133` |
| `kategori_barang` | `KAT-` | `KAT-001` |

### Ringkasan 6 Tabel Database (`001_ lapis_labu_schema.sql`)

| Tabel | Kolom Utama | Fungsi |
|---|---|---|
| `user` | `id` (`varchar`), `nama`, `email`, `status`, `password`, `role` | Menyimpan akun pengguna (`Admin` dan `Owner`) beserta hash password (`pgcrypto` bcrypt) |
| `kategori_barang` | `id` (`varchar`), `nama_kategori` | Master 4 kategori baku (`Bahan Baku`, `Kemasan`, `Operasional`, `Lainnya`) |
| `produk` | `id` (`varchar`), `id_kategori`, `nama_barang`, `satuan_harga` (`int4`), `jumlah_barang` (`numeric`), `subtotal` (`int8`) | Menyimpan rincian item belanja, harga satuan, kuantitas, dan subtotal |
| `pengeluaran` | `id` (`varchar`), `id_user`, `total_harga` (`int8`), `tanggal_nota` (`date`), `lampiran`, `catatan`, `nama_toko` | Tabel induk transaksi/nota pengeluaran |
| `detail_pengeluaran` | `id` (`varchar`), `id_pengeluaran`, `id_produk` | Tabel penghubung antara nota `pengeluaran` dan item `produk` |
| `ai_logs` | `id` (`varchar`), `id_user`, `lampiran`, `hasil` (`text`), `status` (`success`/`failed`/`timeout`), `pesan_error` (`text`), `durasi_ms` (`int4`), `dibuat_pada` (`timestamptz`) | Mencatat riwayat pemanggilan layanan Gen AI (OCR & klasifikasi), status, error, dan durasi proses |

### Urutan Menjalankan Skrip SQL di Supabase

1. Jalankan `sql/001_ lapis_labu_schema.sql` untuk membuat 6 tabel, relasi *foreign key*, constraint `CHECK`, 7 indeks, dan 4 kategori awal (`KAT-001` s/d `KAT-004`).
2. Jalankan `sql/002_seed_user.sql` untuk mengaktifkan ekstensi `pgcrypto` dan mengisi akun awal (`USR-001`, `USR-002`).
3. Jalankan `sql/003_seed_pengeluaran.sql` untuk mengisi data awal `produk`, `pengeluaran`, dan `detail_pengeluaran`.
4. Unggah seluruh berkas di `seed_assets/gambar_nota/` ke bucket **`gambar_nota`** di Supabase Storage.

## Akun Dummy (Demo & Pengujian)

Gunakan akun berikut untuk menguji aplikasi di [lapis-labu-ai-expense-tracker.vercel.app](https://www.google.com/search?q=https%3A%2F%2Flapis-labu-ai-expense-tracker.vercel.app%2F):

| Peran | Email | Password | Akses Utama |
|---|---|---|---|
| **Owner** | `owner@lapislabu.test` | `owner123` | Dashboard analitik Streamlit, laporan (*read-only* & ekspor PDF), manajemen pengguna, dan profil |
| **Admin** | `admin@lapislabu.test` | `admin123` | Ringkasan pengeluaran, pindai nota AI, input manual, ubah/hapus pengeluaran, dan notifikasi pengingat |

## Bukti Implementasi Tech Stack Full-Stack

### 1. Solusi & Pengalaman Pengguna UMKM (6/6 ✅)

| # | Item | Status | Bukti & Tautan |
|---|---|---|---|
| 1 | Menyelesaikan satu masalah UMKM yang jelas untuk pengguna spesifik | ✅ | Pencatatan & pemantauan pengeluaran operasional **Lapis Labu Samarinda** untuk **Admin** & **Owner** ([Aplikasi Live](https://www.google.com/search?q=https%3A%2F%2Flapis-labu-ai-expense-tracker.vercel.app%2F)) |
| 2 | Memiliki minimal 2 fitur utama yang menjawab masalah tersebut | ✅ | Pindai Nota AI (OCR + klasifikasi otomatis), Input Manual, Laporan & Filter + Ekspor PDF, Dashboard Analitik Owner, dan Manajemen Pengguna ([Front-End README](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FA26-CS122%2Flapis-labu-ai-expense-tracker%2Fblob%2Fmain%2Ffrontend%2FREADME.md)) |
| 3 | Memberikan hasil yang sesuai dengan aksi atau input pengguna | ✅ | Formulir tervalidasi (Joi di Back-End & validator di Front-End), sinkronisasi CRUD langsung ke database Supabase |
| 4 | Memberi tanda yang jelas saat aksi berhasil, gagal, atau sedang diproses | ✅ | *Loading spinner*/overlay, *toast* sukses/error spesifik, serta pesan error jelas saat foto buram atau layanan AI gangguan |
| 5 | Mudah digunakan pelaku UMKM dengan panduan yang jelas | ✅ | Antarmuka berbahasa Indonesia, alur catat nota < 90 detik, panduan pratinjau/foto struk, serta dokumentasi pengguna |
| 6 | Dapat diakses publik secara online melalui browser, termasuk di ponsel | ✅ | Dideploy di [Vercel](https://www.google.com/search?q=https%3A%2F%2Flapis-labu-ai-expense-tracker.vercel.app%2F) dengan tata letak responsif desktop (*Sidebar*) dan ponsel (*BottomNav*) |

### 2. Arsitektur, Integrasi & Keandalan Full-Stack (11/11 ✅)

| # | Item | Status | Bukti & Tautan |
|---|---|---|---|
| 7 | Front-end dan Back-end dibangun terpisah (*decoupled*) dan terhubung lewat *networking call* | ✅ | Front-End di [Vercel](https://www.google.com/search?q=https%3A%2F%2Flapis-labu-ai-expense-tracker.vercel.app%2F) berkomunikasi lewat HTTP dengan Back-End di [Railway](https://www.google.com/search?q=https%3A%2F%2Flapislabu-backend-production.up.railway.app%2F) (`CORS_ORIGIN` dikonfigurasi) |
| 8 | Front-end dibangun dengan *module bundler* | ✅ | Menggunakan **Vite 8** (`frontend/vite.config.js`, `frontend/package.json`) |
| 9 | Back-end dibangun dengan Express dan URL API sesuai konvensi | ✅ | **Express 5** dengan seluruh endpoint di bawah `/api/v1/...` ([Back-End README](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FA26-CS122%2Flapis-labu-ai-expense-tracker%2Fblob%2Fmain%2Fbackend%2FREADME.md)) |
| 10 | Antarmuka menggunakan CSS framework dan komponen UI modern | ✅ | **Tailwind CSS 4** (`@tailwindcss/vite`), Lucide React, dan komponen UI pakai ulang di `frontend/src/components/ui/` |
| 11 | *Networking calls* menggunakan Axios | ✅ | `frontend/src/lib/axios.js` (interceptor token JWT & penanganan `401`) |
| 12 | Data tersimpan secara persisten | ✅ | Database PostgreSQL **Supabase** dan gambar nota pada bucket **`gambar_nota`** di Supabase Storage |
| 13 | Layanan Gen AI diakses melalui Back-End, bukan langsung dari Front-End | ✅ | Front-End memanggil `POST /api/v1/expenses/scan` di Back-End Railway, lalu Back-End meneruskannya ke [Layanan AI FastAPI](https://fastapi-ai-production-lapislabu.up.railway.app/) (`backend/src/services/ai.service.js`) |
| 14 | Hasil tim Data Science tampil pada fitur yang relevan | ✅ | [Dashboard Streamlit](https://dashboard-lapislabu.streamlit.app/) disematkan ke komponen `StreamlitBeranda.jsx` di halaman Beranda Owner |
| 15 | Riwayat hasil layanan Gen AI tersimpan di database | ✅ | Tabel `ai_logs` mencatat hasil, status, pesan error, dan `durasi_ms` setiap pemanggilan AI (`backend/src/services/ai.service.js`) |
| 16 | Back-End memvalidasi data menggunakan *schema validation* | ✅ | Validasi body dan query menggunakan **Joi** (`backend/src/validations/`, `backend/src/middlewares/validate.js`) |
| 17 | Menangani kegagalan aplikasi maupun layanan Gen AI & Data Science dengan pesan jelas | ✅ | `AiError`, `DsError`, `errorHandler.js` di Back-End, fallback `422`/`500` di FastAPI, serta fallback input manual di Front-End |

### 3. Side Quest — Desain, Kolaborasi & Deployment (5/5 ✅)

| # | Item | Status | Bukti & Tautan |
|---|---|---|---|
| 18 | Mockup dibuat sebelum pengembangan | ✅ | [Desain UI/UX Figma Lapis Labu Samarinda](https://www.google.com/search?q=https%3A%2F%2Fwww.figma.com%2Fdesign%2Fl6CKurut6G1vNh5bhOtmw5%2FLapis-Labu-Samarinda%3Fnode-id%3D1-4%26t%3DEIZ9zai0kFhkQY0G-1) |
| 19 | Antarmuka responsif dengan keputusan desain yang jelas | ✅ | Palet warna khas (`pumpkin`, `leaf`, `cream`, `charcoal`), tema terang/gelap, serta tata letak khusus desktop dan mobile |
| 20 | Riwayat kode dikelola dengan Git dan GitHub | ✅ | Repositori [A26-CS122/lapis-labu-ai-expense-tracker](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FA26-CS122%2Flapis-labu-ai-expense-tracker) |
| 21 | Kontrak API & format data disepakati bersama tim Gen AI dan Data Science sebelum pengembangan | ✅ | [API Contract](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FA26-CS122%2Flapis-labu-ai-expense-tracker%2Fblob%2Fmain%2Fbackend%2Fdocs%2Fapi-contract.md) dan [Kesepakatan Data](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FA26-CS122%2Flapis-labu-ai-expense-tracker%2Fblob%2Fmain%2Fdata-science%2Fdocs%2Fkesepakatan_data.md) |
| 22 | Aplikasi di-deploy ke layanan gratis / *free tier* | ✅ | **Vercel** (Front-End), **Railway** (Back-End & FastAPI AI), **Supabase** (DB & Storage), dan **Streamlit Community Cloud** (Dashboard) |

## Dokumentasi Modul Lain

| Modul / Dokumen | Tautan |
|---|---|
| **Front-End README** | [frontend/README.md](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FA26-CS122%2Flapis-labu-ai-expense-tracker%2Fblob%2Fmain%2Ffrontend%2FREADME.md) |
| **Back-End README** | [backend/README.md](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FA26-CS122%2Flapis-labu-ai-expense-tracker%2Fblob%2Fmain%2Fbackend%2FREADME.md) |
| **Data Science README** | [data-science/README.md](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FA26-CS122%2Flapis-labu-ai-expense-tracker%2Fblob%2Fmain%2Fdata-science%2FREADME.md) |
| **AI / Gen AI README** | [genai/README.md](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FA26-CS122%2Flapis-labu-ai-expense-tracker%2Fblob%2Fmain%2Fgenai%2FREADME.md) |
| **API Contract** | [backend/docs/api-contract.md](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FA26-CS122%2Flapis-labu-ai-expense-tracker%2Fblob%2Fmain%2Fbackend%2Fdocs%2Fapi-contract.md) |
| **Desain UI/UX (Figma)** | [Figma Lapis Labu Samarinda](https://www.google.com/search?q=https%3A%2F%2Fwww.figma.com%2Fdesign%2Fl6CKurut6G1vNh5bhOtmw5%2FLapis-Labu-Samarinda%3Fnode-id%3D1-4%26t%3DEIZ9zai0kFhkQY0G-1) |



## Link Routes

# Backend

## Tanpa login

- https://lapislabu-backend-production.up.railway.app/api/v1/health
- https://lapislabu-backend-production.up.railway.app/api/v1/health/db

## Auth

- POST https://lapislabu-backend-production.up.railway.app/api/v1/auth/login
- POST https://lapislabu-backend-production.up.railway.app/api/v1/auth/logout

## Profile

- GET, PUT https://lapislabu-backend-production.up.railway.app/api/v1/profile
- PUT https://lapislabu-backend-production.up.railway.app/api/v1/profile/password

## Categories

- GET https://lapislabu-backend-production.up.railway.app/api/v1/categories
- GET https://lapislabu-backend-production.up.railway.app/api/v1/categories/:id

## Expenses

- GET, POST https://lapislabu-backend-production.up.railway.app/api/v1/expenses
- GET, PUT, DELETE https://lapislabu-backend-production.up.railway.app/api/v1/expenses/:id
- GET https://lapislabu-backend-production.up.railway.app/api/v1/expenses/summary
- GET https://lapislabu-backend-production.up.railway.app/api/v1/expenses/insights
- GET https://lapislabu-backend-production.up.railway.app/api/v1/expenses/export
- GET https://lapislabu-backend-production.up.railway.app/api/v1/expenses/:id/lampiran
- POST https://lapislabu-backend-production.up.railway.app/api/v1/expenses/upload
- POST https://lapislabu-backend-production.up.railway.app/api/v1/expenses/scan
- POST https://lapislabu-backend-production.up.railway.app/api/v1/expenses/klasifikasi

## Users (Owner)

- GET, POST https://lapislabu-backend-production.up.railway.app/api/v1/users
- GET, PUT, DELETE https://lapislabu-backend-production.up.railway.app/api/v1/users/:id
- PUT https://lapislabu-backend-production.up.railway.app/api/v1/users/:id/password

## Notifications (Admin)

- GET https://lapislabu-backend-production.up.railway.app/api/v1/notifications
- PATCH https://lapislabu-backend-production.up.railway.app/api/v1/notifications/read
- PATCH https://lapislabu-backend-production.up.railway.app/api/v1/notifications/settings

# Genai

- GET https://fastapi-ai-production-lapislabu.up.railway.app/
- POST https://fastapi-ai-production-lapislabu.up.railway.app/api/klasifikasi
- POST https://fastapi-ai-production-lapislabu.up.railway.app/api/scan-nota
- GET https://fastapi-ai-production-lapislabu.up.railway.app/docs (bawaan FastAPI, belum aku pastikan aktif)