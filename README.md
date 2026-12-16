# Si Lapis Labu | Lapis Labu AI Expense Tracker

Aplikasi web pencatatan dan pemantauan pengeluaran operasional berbasis kecerdasan buatan (AI) untuk **UMKM Lapis Labu Samarinda**, dibangun oleh **Tim Labubu (A26-CS122)**.

**Akses Aplikasi Web:** [lapis-labu-ai-expense-tracker.vercel.app](https://lapis-labu-ai-expense-tracker.vercel.app/)

## Tentang Aplikasi | Si Lapis Labu

**Si Lapis Labu** (*Lapis Labu AI Expense Tracker*) adalah aplikasi web *Single-Page Application* (SPA) yang mempermudah pencatatan struk belanja harian, pengelompokan pos pengeluaran otomatis, hingga pemantauan kesehatan biaya operasional secara *real-time*. Aplikasi ini dirancang dengan arsitektur *decoupled* yang memisahkan antarmuka Front-End, REST API Back-End, layanan AI (OCR & klasifikasi), dashboard analitik Data Science, serta database cloud.

### Fitur Utama

- **Pindai Nota AI (OCR & Klasifikasi Otomatis):** Unggah foto struk atau ambil langsung dari kamera perangkat (`JPG`/`PNG`, maks 10 MB di Front-End/Back-End dan maks 5 MB di Layanan AI). Layanan AI mengekstrak nama toko, tanggal, daftar item, dan nominal via Google Gemini API lalu mengelompokkan kategori item (`Bahan Baku`, `Kemasan`, `Operasional`, `Lainnya`) menggunakan model *Machine Learning* terlatih.
- **Input Manual Tervalidasi & Saran Kategori:** Pencatatan nota secara manual dengan perhitungan subtotal otomatis, validasi input ketat, dan dukungan klasifikasi kategori teks.
- **Dashboard Analitik Owner (Real-Time):** Visualisasi KPI pengeluaran (hari ini, minggu ini, bulan ini), kategori tertinggi, grafik tren mingguan & rata-rata harian, pantauan kenaikan harga bahan baku rutin (>10%), serta sistem peringatan dini (deteksi anomali nominal ekstrem).
- **Laporan, Filter Gabungan & Ekspor PDF:** Pencarian nama pengeluaran, filter periode (harian, mingguan, bulanan) dan kategori, reset filter, detail nota beserta lampiran foto, serta cetak/ekspor laporan PDF berformat A4.
- **Notifikasi Admin & Manajemen Pengguna:** Pengingat pencatatan harian, ringkasan harian, peringatan nota tanpa foto beserta suara notifikasi untuk Admin, serta manajemen akun pengguna (CRUD) khusus Owner.
- **Antarmuka Adaptif:** Mendukung tema terang/gelap (*dark mode*) dan tata letak responsif untuk desktop maupun ponsel.

### Alur Aplikasi Web

1. **Autentikasi & Pengarahan Peran:** Pengguna masuk melalui `/login` menggunakan akun `Admin` atau `Owner`, lalu sistem mengarahkan ke halaman sesuai hak akses dengan token JWT.
2. **Alur Admin (Pencatatan Harian < 90 Detik):**
   - Admin memilih **Pindai Nota** (kamera/unggah foto) atau **Input Manual**.
   - Jika memindai nota, Front-End mengirim foto ke Back-End Express → Back-End meneruskan ke layanan FastAPI AI → Gemini membaca isi nota & `LinearSVC` memprediksi kategori item → hasil dicatat ke `ai_logs` → Admin memeriksa/mengoreksi data (termasuk melengkapi harga satuan dan jumlah barang) lalu menyimpan nota ke database Supabase (foto nota disimpan di bucket `gambar_nota`).
   - Admin dapat mengelola transaksi di **Laporan**, mengekspor PDF, dan memantau **Notifikasi**.
3. **Alur Owner (Pemantauan & Pengelolaan):**
   - Owner membuka **Beranda** yang menyematkan **Dashboard Streamlit** terhubung langsung ke database PostgreSQL Supabase secara *real-time*.
   - Owner meninjau **Laporan** (*read-only* + ekspor PDF) dan mengelola akun staf pada menu **Pengguna**.

## Desain UI/UX | Warm Artisanal Ledger

Antarmuka **Si Lapis Labu** dirancang untuk mendukung pencatatan pengeluaran harian oleh Admin dan pemantauan bisnis oleh Owner. Sistem desain *Warm Artisanal Ledger* menggunakan nuansa warna hangat yang terinspirasi dari labu kuning, daun pandan, dan adonan krim, dengan tata letak bergaya buku kas digital agar tanggal, nama toko, item, dan nominal Rupiah mudah dipindai.

| Elemen | Standar Desain |
|---|---|
| **Warna** | `pumpkin` `#f28c28` untuk aksi utama; `leaf` `#4c8c3f` untuk status positif; `cream` `#fff8ec` untuk latar Light Mode; `charcoal` `#2b2b2b` dan `charcoal-card` `#363636` untuk Dark Mode; `danger` `#d64545` untuk error dan aksi hapus. |
| **Tipografi** | Inter Variable, dengan judul dan nominal utama menggunakan bobot semibold/bold serta metadata sekunder yang lebih lembut. |
| **Desktop** | Sidebar kiri yang dapat diciutkan dan TopNav di bagian atas pada layar `>= 1280px`. |
| **Mobile & Tablet** | Sidebar digantikan BottomNav untuk mendukung penggunaan satu tangan pada layar `< 1280px`. |
| **Navigasi Admin** | Lima menu dengan tombol Pindai di posisi tengah sebagai tombol lingkaran menonjol; menyediakan akses ke ringkasan pengeluaran, input manual, pemindaian nota, laporan, dan notifikasi. |
| **Navigasi Owner** | Empat menu: Beranda, Laporan, Pengguna, dan Profil. Laporan bersifat *read-only*. |
| **Pemindaian Nota** | Mobile memprioritaskan kamera belakang dan kontrol lampu kilat; desktop memprioritaskan unggah gambar nota. |
| **Komponen & Bentuk** | Kartu/kontainer `rounded-2xl`, tombol `rounded-xl` atau `rounded-full`, permukaan kartu yang dibedakan dari latar, garis tepi tipis, dan bayangan halus. |
| **Feedback & Tema** | Menyediakan state login gagal, splash screen, loading OCR/sinkronisasi, fallback Input Manual saat AI gagal, serta pengalih Light/Dark Mode. |

Dokumentasi keputusan desain lengkap: [DESIGN.md](./DESIGN.md).  
**Prototype interaktif Figma:** [Lihat Prototype UI/UX Si Lapis Labu Samarinda](https://www.figma.com/proto/l6CKurut6G1vNh5bhOtmw5/Lapis-Labu-Samarinda?node-id=310-14282&p=f&t=bi9ZH09ELmC52jqo-1&scaling=min-zoom&content-scaling=fixed&page-id=1%3A4&starting-point-node-id=310%3A14282&show-proto-sidebar=1).

## UMKM Lapis Labu Samarinda

**Lapis Labu Samarinda** adalah UMKM kuliner khas asal Samarinda yang telah beroperasi sejak tahun **2016** dan dikelola oleh **Ibu Oktifani Puji Fitriani** (dengan **Mba Tina** sebagai PIC operasional dan ±15 pegawai).

### Masalah yang Dihadapi

- Pencatatan pengeluaran operasional masih dilakukan secara manual dan bergantung pada nota pembelian fisik yang sering terselip, hilang, atau lupa dicatat saat jam kerja sedang padat.
- Pengelompokan pos pengeluaran antar-item belanja sering tidak konsisten.
- Pemilik usaha kesulitan memantau total pengeluaran, lonjakan harga bahan baku utama, serta transaksi tidak wajar secara *real-time* untuk menjaga margin keuntungan.

### Solusi dari Masalah

- Menghadirkan alur pencatatan pengeluaran digital yang selesai **di bawah 90 detik per transaksi** melalui pemindaian foto nota berbasis AI dan formulir input manual yang ringkas.
- Menyimpan seluruh data transaksi dan foto nota secara persisten di cloud agar tidak lagi bergantung pada kertas fisik.
- Menyajikan dashboard analitik dan sistem peringatan dini berbasis data historis agar pemilik usaha dapat mengambil keputusan pengadaan stok secara cepat dan tepat.

### Target Pengguna

| Peran | Pengguna | Tugas Utama di Aplikasi |
|---|---|---|
| **Admin** | Staf Operasional | Mencatat pengeluaran (pindai nota AI & input manual), mengelola transaksi, memantau notifikasi pengingat |
| **Owner** | Pemilik UMKM | Memantau KPI, tren biaya, pantauan harga bahan baku & anomali di Dashboard, meninjau laporan/ekspor PDF, dan mengelola akun pengguna |

## Struktur Repositori

```text
lapis-labu-ai-expense-tracker/
├── README.md
├── ARCHITECTURE.md  # Susunan layanan, diagram alur data, dan keputusan teknis sistem
├── DESIGN.md        # Sistem desain Warm Artisanal Ledger dan keputusan UI/UX responsif
├── SECURITY.md      # Analisis ancaman, kontrol akses, OWASP Top 10, dan penanganan insiden
├── docs/            # Dokumentasi tata kelola TI, SLA, manajemen proyek, SPK, dan log KPI
├── frontend/        # Aplikasi web React + Vite + Tailwind CSS
├── backend/         # REST API Express.js (/api/v1) + validasi Joi + integrasi AI & Supabase
├── genai/           # Layanan REST API FastAPI (Gemini OCR + model klasifikasi TF-IDF LinearSVC)
├── data-science/    # Notebook EDA, dataset bersih, model analitik, dan aplikasi Dashboard Streamlit
└── deploy/          # Skema SQL Supabase, ERD, dataset seed, dan foto nota awal
```

## Tech Stack

1. **Front-End:** React 19, Vite 8, React Router DOM 7, Tailwind CSS 4 (`@tailwindcss/vite`), Axios, Lucide React, `@fontsource-variable/inter`.
2. **Back-End:** Node.js, Express 5 (`/api/v1`), PostgreSQL (`pg`), Joi (*schema validation*), JSON Web Token (`jsonwebtoken`) & `bcrypt`, Multer, Supabase Storage (`gambar_nota`), CORS.
3. **UI/UX:** Sistem desain *Warm Artisanal Ledger* dengan palet warna `pumpkin` (`#f28c28`), `leaf` (`#4c8c3f`), `cream` (`#fff8ec`), `charcoal` (`#2b2b2b`), `charcoal-card` (`#363636`), dan `danger` (`#d64545`); tipografi Inter Variable; serta dukungan *Light Mode* dan *Dark Mode*. Desain responsif membedakan navigasi Admin dan Owner: Sidebar + TopNav pada desktop, BottomNav pada mobile/tablet, dengan tombol Pindai sebagai aksi utama di tengah navigasi Admin. Detail keputusan desain tersedia di [DESIGN.md](./DESIGN.md). [Lihat Prototype UI/UX Figma](https://www.figma.com/proto/l6CKurut6G1vNh5bhOtmw5/Lapis-Labu-Samarinda?node-id=310-14282&p=f&t=bi9ZH09ELmC52jqo-1&scaling=min-zoom&content-scaling=fixed&page-id=1%3A4&starting-point-node-id=310%3A14282&show-proto-sidebar=1).
4. **Data Science:** Python 3, Pandas, NumPy, Scikit-Learn, Joblib, Plotly, Streamlit & `streamlit-autorefresh`, `psycopg2-binary` (terhubung ke database PostgreSQL Supabase via `DATABASE_URL`).
5. **AI Engineer:** Python 3, FastAPI, Google Gemini API (`google-genai`), Scikit-Learn (`TF-IDF` + `LinearSVC` vs `MultinomialNB`), Joblib, Pillow (`PIL`), Uvicorn, Swagger UI (`/docs`).
6. **Deployment & Database:** Vercel (Front-End), Railway (Back-End & FastAPI AI), Streamlit Community Cloud (Dashboard Analitik), dan Supabase (Database PostgreSQL 6 tabel + Storage bucket `gambar_nota`).

## Cara Mengakses & Menjalankan

### 1. Akses Online (Produksi)

| Layanan | Platform | Tautan |
|---|---|---|
| **Aplikasi Web (Front-End)** | Vercel | [https://lapis-labu-ai-expense-tracker.vercel.app/](https://lapis-labu-ai-expense-tracker.vercel.app/) |
| **REST API Back-End** | Railway | [https://lapislabu-backend-production.up.railway.app/](https://lapislabu-backend-production.up.railway.app/) |
| **Layanan AI & Swagger UI** | Railway | [https://fastapi-ai-production-lapislabu.up.railway.app/docs](https://fastapi-ai-production-lapislabu.up.railway.app/docs) |
| **Dashboard Analitik** | Streamlit Community Cloud | [https://dashboard-lapislabu.streamlit.app/](https://dashboard-lapislabu.streamlit.app/) |

### 2. Akun Dummy (Demo & Pengujian)

Gunakan akun berikut untuk mencoba aplikasi di [lapis-labu-ai-expense-tracker.vercel.app](https://lapis-labu-ai-expense-tracker.vercel.app/):

| Peran | Email | Password |
|---|---|---|
| **Owner** | `owner@lapislabu.test` | `owner123` |
| **Admin** | `admin@lapislabu.test` | `admin123` |

### 3. Menjalankan Secara Lokal

Salin `.env.example` menjadi `.env` di masing-masing folder layanan lalu jalankan:

```bash
git clone https://github.com/A26-CS122/lapis-labu-ai-expense-tracker.git
cd lapis-labu-ai-expense-tracker

# 1. Back-End (port 3000)
cd backend && cp .env.example .env && npm install && npm run dev

# 2. Layanan AI FastAPI (port 8000)
cd ../genai && cp .env.example .env && pip install -r requirements.txt && uvicorn app.main:app --reload --port 8000

# 3. Dashboard Streamlit (port 8501)
cd ../data-science/streamlit-app && pip install -r requirements.txt && streamlit run dashboard.py

# 4. Front-End React (port 5173)
cd ../../frontend && cp .env.example .env && npm install && npm run dev
```

## Tim Labubu | A26-CS122

| # | Nama | ID Peserta | Peran |
|---|---|---|---|
| 1 | Khairunisa Aprilia | `fs269b6x0887` | AI Full-Stack Developer (Ketua Tim) |
| 2 | Maifariza Aulia Dyas | `fs269b6x0959` | AI Full-Stack Developer |
| 3 | Zahraturramadhani | `fs269b6x1812` | AI Full-Stack Developer |
| 4 | Dinda Aulia Rizky | `ds269b6x0464` | Data Science Specialist |
| 5 | Grace Vies Angel | `ds269b6x0684` | Data Science Specialist |
| 6 | Muhammad Fachri | `ae269b6y1130` | Next-Gen AI Engineer |

## Dokumentasi Lain

| Dokumen | Penjelasan |
|---|---|
| [Arsitektur Sistem (ARCHITECTURE.md)](./ARCHITECTURE.md) | Susunan layanan *decoupled*, diagram alur sistem, skema database, dan keterbatasan teknis |
| [Desain UI/UX (DESIGN.md)](./DESIGN.md) | Sistem desain *Warm Artisanal Ledger*, keputusan responsif Desktop & Mobile, komponen, state feedback, dan [Prototype Figma](https://www.figma.com/proto/l6CKurut6G1vNh5bhOtmw5/Lapis-Labu-Samarinda?node-id=310-14282&p=f&t=bi9ZH09ELmC52jqo-1&scaling=min-zoom&content-scaling=fixed&page-id=1%3A4&starting-point-node-id=310%3A14282&show-proto-sidebar=1) |
| [Keamanan Sistem (SECURITY.md)](./SECURITY.md) | Identifikasi ancaman, kontrol akses JWT & RBAC, analisis OWASP Top 10, uji keamanan, dan prosedur insiden |
| [Tata Kelola TI (docs/IT-GOVERNANCE.md)](./docs/IT-GOVERNANCE.md) | Rancangan tata kelola TI berbasis COBIT 2019, pemangku kepentingan, dan *goal cascade* |
| [Manajemen Layanan & SLA (docs/SERVICE-CATALOG-SLA.md)](./docs/SERVICE-CATALOG-SLA.md) | Katalog layanan TI, SLA, OLA, manajemen rilis/insiden, dan *CSI register* berbasis ITIL |
| [Piagam & Manajemen Proyek (docs/PROJECT-CHARTER.md)](./docs/PROJECT-CHARTER.md) | Piagam proyek, WBS, jadwal jalur kritis (CPM/Gantt), matriks risiko, dan pengendalian perubahan |
| [Sistem Pendukung Keputusan (docs/DECISION-SUPPORT.md)](./docs/DECISION-SUPPORT.md) | Konsep SPK, tabel/pohon keputusan, simulasi AHP/SAW/TOPSIS, logika fuzzy, dan evaluasi model peramalan |
| [Usability & Log KPI (docs/USABILITY-AND-KPI-LOG.md)](./docs/USABILITY-AND-KPI-LOG.md) | Analisis faktor manusia, ragam dialog, 7 tahap aksi Norman, uji kontras WCAG, dan log KPI pengguna |
| [Front-End README](./frontend/README.md) | Struktur aplikasi React + Vite, daftar rute, layanan Axios, dan konfigurasi environment |
| [Back-End README](./backend/README.md) | Arsitektur Express REST API, daftar endpoint `/api/v1`, validasi Joi, dan keamanan |
| [Data Science README](./data-science/README.md) | Alur EDA, *feature engineering* 24 kolom, dashboard Streamlit, dan bukti checklist |
| [AI / Gen AI README](./genai/README.md) | Layanan FastAPI OCR Gemini, *preprocessing*, perbandingan model NLP, dan Swagger UI |
| [Deployment \& Database README](./deploy/README.md) | Arsitektur *deployment* produksi, skema SQL Supabase, ERD, dan bucket `gambar_nota` |
| [API Contract](./backend/docs/api-contract.md) | Spesifikasi lengkap request, response, dan kode error endpoint Back-End |
| [Kesepakatan Data](./data-science/docs/kesepakatan_data.md) | Standar skema database, format nilai, dan kebijakan data primer vs *dummy* |