# Front-End | Lapis Labu AI Expense Tracker

## Deskripsi Pengerjaan

Front-end adalah aplikasi web *Single-Page Application* (SPA) berbasis React dan Vite untuk pencatatan pengeluaran operasional **Lapis Labu Samarinda**. Ia berdiri terpisah dari back-end (Express REST API) dan berkomunikasi lewat HTTP menggunakan Axios, serta menyediakan mode *mock* lokal agar antarmuka tetap bisa diuji tanpa server back-end.

Yang dikerjakan front-end:

- **Identitas & UI/UX adaptif:** palet warna khas (`pumpkin`, `leaf`, `cream`, `charcoal`), galeri produk Lapis Labu pada halaman login, tema terang/gelap (*dark mode*), tata letak responsif (Sidebar + Top Nav di desktop, Bottom Nav + Top Nav di mobile), *splash screen*, serta indikator status UI (*loading spinner*, *toast* sukses, dan pesan error ramah pengguna).
- **Autentikasi dan hak akses:** halaman login dengan redirect otomatis sesuai peran, penyimpanan sesi JWT di `localStorage`, interceptor Axios (sisip token dan logout otomatis saat `401`), serta pembatasan rute untuk peran `Admin` dan `Owner`.
- **Beranda dan analitik Data Science:** ringkasan pengeluaran beraksen oranye (`RingkasanAdmin`) untuk Admin, serta integrasi dashboard Streamlit (`StreamlitBeranda`) untuk Owner yang menampilkan metrik, pantauan harga, grafik analitik, dan kontrol periode/kategori.
- **Pencatatan pengeluaran:** input manual nota beserta daftar item dan kategori, ubah nota, serta detail dan penghapusan pengeluaran.
- **Pindai nota AI:** unggah foto atau ambil gambar langsung dari kamera perangkat (`useCamera`) pada tampilan desktop maupun mobile, validasi format/ukuran (`JPG`/`PNG`, maks 10 MB), lalu meneruskan hasil OCR ke formulir pengeluaran.
- **Laporan dan ekspor PDF:** daftar pengeluaran dengan pencarian nama pengeluaran, filter gabungan (periode harian/mingguan/bulanan, tanggal, kategori) beserta tombol Reset Filter, paginasi, cadangan sumber data (`reportDataService`), serta halaman pratinjau dan cetak/ekspor PDF (`@media print` A4 portrait).
- **Notifikasi admin:** ikon notifikasi di Top Nav, daftar notifikasi pengingat, ringkasan harian, dan nota tanpa foto, lengkap dengan pengaturan pengingat, notifikasi sistem browser, dan suara notifikasi.
- **Manajemen pengguna dan profil:** kelola daftar pengguna (CRUD), tambah/ubah akun, serta lihat dan ubah profil (khusus Owner untuk manajemen pengguna).

Semua rute berada di bawah `BrowserRouter` (`src/App.jsx`).

| Grup / Halaman | Path | Peran |
|---|---|---|
| Autentikasi | `/login` | Publik (tamu) |
| Beranda | `/` | Admin, Owner |
| Laporan | `/laporan`, `/laporan/ekspor-pdf`, `/laporan/:id` | Admin, Owner |
| Profil | `/profil` | Admin, Owner |
| Catat & Pindai Nota | `/manual`, `/pindai`, `/laporan/:id/ubah` | Admin |
| Notifikasi | `/notifikasi` | Admin |
| Profil Owner & Pengguna | `/profil/ubah`, `/pengguna`, `/pengguna/tambah`, `/pengguna/:id/ubah` | Owner |

## Struktur Proyek Front-End

```text
frontend/
├── index.html
├── package.json
├── vite.config.js
├── eslint.config.js
├── .env.example
├── README.md
├── public/
│   ├── favicon.svg
│   ├── icons.svg
│   ├── logotransparan.png
│   ├── products/
│   └── sounds/
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── assets/
    ├── components/
    ├── config/
    ├── constants/
    ├── context/
    ├── hooks/
    ├── lib/
    ├── mocks/
    ├── pages/
    └── services/
```

### File di root `frontend/`

| File | Isi |
|---|---|
| `index.html` | Dokumen HTML utama, memuat judul halaman, ikon aplikasi, dan skrip awal deteksi tema terang/gelap sebelum React dirender. |
| `package.json` | Daftar dependensi dan skrip npm (`dev`, `build`, `lint`, `preview`). |
| `vite.config.js` | Konfigurasi Vite dengan plugin `@vitejs/plugin-react` dan `@tailwindcss/vite`. |
| `eslint.config.js` | Konfigurasi ESLint untuk file `.js` dan `.jsx` dengan aturan `react-hooks` dan `react-refresh`. |
| `.env.example` | Contoh variabel lingkungan: `VITE_API_BASE_URL` dan `VITE_USE_MOCK`. Salin menjadi `.env` lalu isi. |

### `public/`

| Lokasi | Isi |
|---|---|
| `favicon.svg`, `icons.svg`, `logotransparan.png` | Aset ikon web dan logo transparan Si Lapis Labu. |
| `products/` | Kumpulan foto varian produk Lapis Labu (`.jpg`). |
| `sounds/notification.mp3` | Berkas audio untuk efek suara notifikasi in-app. |

### `src/`

| Lokasi | Isi |
|---|---|
| `main.jsx` | Titik masuk React: membungkus aplikasi dengan `BrowserRouter`, `ThemeProvider`, `ToastProvider`, `AuthProvider`, dan `NotificationProvider`. |
| `App.jsx` | Mengatur *splash screen*, *lazy loading* halaman (`React.lazy` + `Suspense`), dan definisi seluruh rute beserta *route guards*. |
| `index.css` | Stylesheet utama berbasis Tailwind CSS v4 (`@import "tailwindcss"`, `@theme`) dan token warna aplikasi. |
| `assets/` | Aset gambar statis yang diimpor langsung oleh komponen (`logo.jpeg`, `mobile-banner.jpg`). |

### `src/pages/`

| File | Isi |
|---|---|
| `LoginPage.jsx` | Halaman masuk dengan validasi form, galeri produk Lapis Labu, tampil/sembunyikan kata sandi, dan pengalih tema. |
| `DashboardPage.jsx` | Halaman beranda dengan `RingkasanAdmin` untuk Admin dan `StreamlitBeranda` (+ overlay *loading*) untuk Owner. |
| `ManualInputPage.jsx` | Halaman input pengeluaran secara manual menggunakan `ExpenseForm`. |
| `ScanNotaPage.jsx` | Halaman pindai nota AI yang memilih tampilan `ScanDesktop` atau `ScanMobile` sesuai ukuran layar. |
| `ReportsPage.jsx` | Halaman daftar laporan pengeluaran (CRUD untuk Admin, *read-only* untuk Owner) dengan pencarian, filter gabungan, reset filter, ringkasan, dan paginasi. |
| `ExpenseDetailPage.jsx` | Halaman detail satu nota pengeluaran beserta item belanja, lampiran foto (dengan *zoom*), dan aksi ubah/hapus. |
| `EditExpensePage.jsx` | Halaman ubah data pengeluaran yang sudah tersimpan. |
| `ExportPdfPage.jsx` | Halaman pratinjau dan ekspor laporan ke PDF (`@media print` A4 portrait, rekap kategori, rincian transaksi & barang). |
| `NotificationsPage.jsx` | Halaman daftar notifikasi Admin, tombol tandai dibaca, pengaturan pengingat, dan kontrol suara notifikasi. |
| `ProfilePage.jsx` | Halaman profil pengguna yang sedang masuk dan tombol keluar. |
| `OwnerProfileEditPage.jsx` | Halaman ubah profil akun milik Owner. |
| `UsersPage.jsx` | Halaman daftar pengguna beserta pencarian dan filter (khusus Owner). |
| `UserFormPage.jsx` | Halaman tambah dan ubah data pengguna (khusus Owner). |
| `PlaceholderPage.jsx` | Halaman cadangan untuk rute yang tidak ditemukan (`404`). |

### `src/components/`

| Lokasi | Isi |
|---|---|
| `layout/` | Kerangka antarmuka responsif: `AppLayout.jsx`, `Sidebar.jsx`, `TopNav.jsx` (termasuk ikon notifikasi), `BottomNav.jsx`, `SplashScreen.jsx`, dan `ThemeToggle.jsx`. |
| `routing/RouteGuards.jsx` | Penjaga rute: `ProtectedRoute` (wajib login), `PublicOnlyRoute` (khusus tamu), dan `RoleRoute` (pembatasan peran `admin`/`owner`). |
| `expense/` | Komponen pengeluaran: `ExpenseForm.jsx`, `ItemModal.jsx`, dan `CategoryIcon.jsx`. |
| `scan/` | Komponen pindai nota untuk desktop (`ScanDesktop.jsx`) dan mobile (`ScanMobile.jsx`). |
| `reports/PeriodPickerModal.jsx` | Modal pemilih rentang tanggal/periode pada halaman laporan. |
| `users/UserForm.jsx` | Formulir tambah dan ubah pengguna. |
| `ui/` | Komponen UI modern pakai ulang: `Button.jsx`, `Card.jsx`, `ConfirmDialog.jsx`, `DateField.jsx`, `Feedback.jsx`, `Field.jsx`, `Pagination.jsx`, dan `Spinner.jsx`. |
| `StreamlitBeranda.jsx` | Komponen *embed* dashboard Streamlit dengan sinkronisasi tema terang/gelap, metrik, pantauan harga, grafik analitik, dan navigasi aman ke `/laporan`. |

### `src/services/`

Lapisan komunikasi ke REST API back-end via Axios (atau data *mock* jika `VITE_USE_MOCK=true`).

| File | Isi |
|---|---|
| `authService.js` | Autentikasi login ke `POST /auth/login` atau simulasi login pada mode *mock*. |
| `expenseService.js` | CRUD pengeluaran, ringkasan, kategori, dan unduh/unggah lampiran nota. |
| `scanService.js` | Mengirim foto nota ke `POST /expenses/scan` dan memetakan hasil OCR serta kategori ke format front-end. |
| `reportDataService.js` | Mengambil data laporan dari `expenseService` sebagai sumber utama, dengan cadangan ke `fetchTransaksi()` bila diperlukan. |
| `notificationService.js` | Mengambil daftar notifikasi, menandai semua dibaca, dan menyimpan pengaturan pengingat. |
| `userService.js` | CRUD akun pengguna untuk Owner. |

### `src/context/` dan `src/hooks/`

| Lokasi | Isi |
|---|---|
| `context/AuthContext.jsx` | Menyimpan status autentikasi, peran pengguna, fungsi `login`, `logout`, dan `updateUser`. |
| `context/NotificationContext.jsx` | Memantau notifikasi berkala (`60 detik`), menampilkan notifikasi sistem browser, dan memutar suara notifikasi. |
| `context/ThemeContext.jsx` | Mengelola tema `light` / `dark` pada elemen `<html>` dan menyimpannya ke `localStorage`. |
| `context/ToastContext.jsx` | Menyediakan notifikasi *toast* (`success`, `error`, `info`) di seluruh aplikasi. |
| `hooks/useCamera.js` | Mengakses kamera belakang perangkat (`getUserMedia`) dan kontrol lampu kilat (*torch*) untuk pindai nota. |
| `hooks/useMediaQuery.js` | Mendeteksi *breakpoint* layar secara reaktif (desktop vs mobile). |
| `hooks/useQuery.js` | Hook ringan untuk pengambilan data asinkron dengan dukungan kunci dependensi dan `reload()`. |

### `src/lib/`, `src/config/`, `src/constants/`, dan `src/mocks/`

| Lokasi | Isi |
|---|---|
| `lib/axios.js` | Instance Axios dengan `baseURL` dari `VITE_API_BASE_URL`, penyisipan token Bearer otomatis, dan penanganan `401`. |
| `lib/env.js` | Membaca flag `VITE_USE_MOCK`. |
| `lib/transaksiApi.js` | Pengambil data transaksi cadangan dari FastAPI `/transaksi` atau Supabase REST publik dengan normalisasi data. |
| `lib/format.js` | Pemformat angka, Rupiah, ukuran berkas, tanggal Indonesia, dan inisial nama. |
| `lib/money.js` | Perhitungan `calcSubtotal` dan `calcTotal` item belanja. |
| `lib/image.js` | Membuat pratinjau gambar nota terkompresi di canvas browser (`createReceiptPreview`). |
| `lib/validators.js` | Validasi berkas gambar nota (`JPG`/`PNG`, maks 10 MB) dan validasi formulir pengeluaran. |
| `lib/storage.js` | Pembantu baca/simpan/hapus data autentikasi di `localStorage` (`lapislabu_auth`). |
| `lib/notifSound.js` | Pengelola suara notifikasi in-app (`notification.mp3`) dan preferensi bisu/aktif. |
| `config/navigation.js` | Daftar menu navigasi per peran (`NAV_ITEMS`), label peran, dan pemetaan judul halaman (`getPageTitle`). |
| `constants/categories.js` | Daftar kategori pengeluaran tetap: `Bahan Baku`, `Kemasan`, `Operasional`, `Lainnya`. |
| `mocks/db.js` | Basis data *mock* lokal di `localStorage` (`lapislabu_mock_db_v3`) untuk pengembangan tanpa back-end. |

## Tech Stack

| Teknologi | Fungsi |
|---|---|
| React 19 (`react`, `react-dom`) | Pustaka utama pembangun antarmuka pengguna |
| Vite 8 | *Module bundler* dan server pengembangan cepat |
| React Router DOM 7 | Pengaturan rute SPA dan proteksi halaman berbasis peran |
| Tailwind CSS 4 (`@tailwindcss/vite`) | Framework CSS modern dan dukungan tema terang/gelap (`@theme`) |
| Axios | Klien HTTP (*networking calls*) untuk komunikasi dengan REST API back-end |
| Lucide React | Kumpulan ikon antarmuka modern |
| `@fontsource-variable/inter` | Paket font lokal Inter Variable |
| ESLint 10 | Pengecekan kualitas kode JavaScript dan React Hooks |

## Konfigurasi Environment (`.env`)

Salin `.env.example` menjadi `.env`, lalu isi nilainya sesuai lingkungan pengembangan atau produksi.

```bash
cp .env.example .env
npm install
npm run dev
```

Skrip lain yang tersedia di `package.json`:

- `npm run build`: membangun bundel produksi ke folder `dist/`.
- `npm run preview`: meninjau hasil build produksi secara lokal.
- `npm run lint`: menjalankan pemeriksaan ESLint ke seluruh proyek.

**Variabel utama**

| Variabel | Bawaan | Fungsi |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:3000/api/v1` | Alamat dasar REST API back-end. Wajib diarahkan ke URL server back-end saat produksi. |
| `VITE_USE_MOCK` | kosong (`false`) | Isi `true` untuk menjalankan aplikasi sepenuhnya dengan data *mock* lokal di `src/mocks/db.js` tanpa koneksi back-end. |

**Variabel opsional (Dashboard & cadangan laporan)**

| Variabel | Bawaan | Fungsi |
|---|---|---|
| `VITE_DASHBOARD_URL` / `VITE_STREAMLIT_URL` | `http://localhost:8501` | Alamat dashboard Streamlit yang disematkan pada komponen `StreamlitBeranda`. |
| `VITE_SUPABASE_URL` | kosong | Alamat proyek Supabase untuk sumber data cadangan di `src/lib/transaksiApi.js`. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | kosong | Kunci publik (*publishable/anon key*) Supabase. Jangan pernah mengisi kunci rahasia (`sb_secret_` / `service_role`) di front-end. |

## Bukti Implementasi Tech Stack

| Item | Bukti |
|---|---|
| Mockup UI/UX dibuat sebelum pengembangan | Desain lengkap Desktop & Mobile di [Figma Lapis Labu Samarinda](https://www.figma.com/design/l6CKurut6G1vNh5bhOtmw5/Lapis-Labu-Samarinda?node-id=1-4&t=EIZ9zai0kFhkQY0G-1) dengan identitas palet warna (`pumpkin`, `leaf`, `cream`, `charcoal`) dan galeri produk di `LoginPage.jsx` |
| Front-end dibangun dengan *module bundler* (Vite) + React | `package.json`, `vite.config.js`, `src/main.jsx`, dan `src/App.jsx` |
| Antarmuka menggunakan CSS framework & komponen UI modern | `src/index.css` (`@import "tailwindcss"`, `@theme`) dan komponen di `src/components/ui/` |
| Layout responsif & tema terang/gelap | `AppLayout.jsx`, `Sidebar.jsx`, `TopNav.jsx`, `BottomNav.jsx`, dan `ThemeContext.jsx` |
| Front-end dan back-end terpisah (*decoupled*) via Axios | `src/lib/axios.js` menggunakan `VITE_API_BASE_URL` dan menyisipkan token `Bearer` untuk seluruh layanan di `src/services/` (dengan toggle `VITE_USE_MOCK`) |
| Hak akses rute berbasis peran (`Admin`, `Owner`) | `LoginPage.jsx` redirect ke `/`, serta `ProtectedRoute` dan `RoleRoute` di `src/App.jsx` dan `src/components/routing/RouteGuards.jsx` |
| Fitur Admin (Dashboard, Input Manual, Pindai Nota AI, Laporan CRUD, Notifikasi, Profil) | `DashboardPage.jsx` (`RingkasanAdmin`), `ManualInputPage.jsx`, `ScanNotaPage.jsx` (`ScanDesktop.jsx` & `ScanMobile.jsx`), `ReportsPage.jsx`, `ExpenseDetailPage.jsx`, `EditExpensePage.jsx`, `NotificationsPage.jsx`, dan `ProfilePage.jsx` |
| Fitur Owner (Dashboard Owner, Laporan *read-only*, Manajemen Pengguna CRUD) | `DashboardPage.jsx` (`StreamlitBeranda`), `ReportsPage.jsx` (`readOnly = role === 'owner'`), `UsersPage.jsx`, `UserFormPage.jsx`, dan `OwnerProfileEditPage.jsx` |
| Pencarian, filter gabungan, reset filter, dan ekspor PDF | `ReportsPage.jsx` (filter `search`, `category`, `daily`/`weekly`/`monthly`, pemilih tanggal, `resetFilters()`) dan `ExportPdfPage.jsx` (`@media print` A4 portrait) |
| Hasil Data Science tampil pada fitur yang relevan | `StreamlitBeranda.jsx` di `DashboardPage.jsx` menampilkan metrik, pantauan harga, grafik analitik, serta kontrol periode/kategori |
| Indikator status UI (*loading*, *toast*, pesan error ramah pengguna) | Overlay *loading*, `Spinner.jsx`, `ToastContext.jsx`, serta penanganan error spesifik di `ScanNotaPage.jsx`, `ManualInputPage.jsx`, `ReportsPage.jsx`, dan `UsersPage.jsx` |

## Dokumentasi Lain

| Dokumen | Penjelasan |
|---|---|
| [Desain UI/UX (Figma)](https://www.figma.com/design/l6CKurut6G1vNh5bhOtmw5/Lapis-Labu-Samarinda?node-id=1-4&t=EIZ9zai0kFhkQY0G-1) | Mockup antarmuka lengkap Desktop & Mobile untuk Lapis Labu Samarinda |
