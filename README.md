# lapis-labu-ai-expense-tracker
AI-Based Operational Expense Recording Web Application for Lapis Labu Samarinda

# Project Progress Tracker Front-End

## Minggu 1 — 3/3 ✅

| # | Item | Status | Bukti |
|---|---|---|---|
| 1 | Mockup UI/UX lengkap (Desktop & Mobile, identitas Lapis Labu, role Admin & Owner) | ✅ | Palet warna (`pumpkin`, `leaf`, `cream`, `charcoal`), galeri produk Lapis Labu di `LoginPage.jsx`, alur role Admin & Owner |
| 2 | Setup proyek React + Vite + Tailwind CSS + Axios | ✅ | `main.jsx`, `App.jsx`, `index.css` (`@import "tailwindcss"`, `@theme`), serta `api` (`axios`) di `authService.js`, `expenseService.js`, `userService.js`, `notificationService.js`, `scanService.js` |
| 3 | Komponen Layout responsif (Sidebar + Top Nav Desktop, Bottom Nav + Top Nav Mobile, Light & Dark Mode) | ✅ | `AppLayout.jsx`, `Sidebar.jsx`, `TopNav.jsx`, `BottomNav.jsx`, serta tema Light & Dark Mode |

## Minggu 2 — 3/3 ✅

| # | Item | Status | Bukti |
|---|---|---|---|
| 4 | Halaman Login (redirect otomatis sesuai role Admin atau Owner) | ✅ | `LoginPage.jsx` memanggil `login(form)` dan mengarahkan ke `/` (`App.jsx` mengatur `RoleRoute` untuk `admin` dan `owner`) |
| 5 | Halaman khusus Admin (Dashboard, Input Manual, Scan Nota kamera/upload + konfirmasi OCR, Laporan CRUD, Profile) | ✅ | `DashboardPage.jsx` (`RingkasanAdmin` dengan ringkasan pengeluaran beraksen oranye, badge jumlah item, panah ke detail, dan *loader* seragam), `ManualInputPage.jsx`, `ScanNotaPage.jsx` (`ScanDesktop.jsx` & `ScanMobile.jsx`), `ReportsPage.jsx`, `ExpenseDetailPage.jsx`, `EditExpensePage.jsx`, `NotificationsPage.jsx`, `ProfilePage.jsx` |
| 6 | Halaman khusus Owner (Dashboard Owner, Laporan Owner read-only, User Management CRUD) | ✅ | `DashboardPage.jsx` (`StreamlitBeranda` + overlay *loading*), `ReportsPage.jsx` (`readOnly = role === 'owner'`), `UsersPage.jsx`, `UserFormPage.jsx`, `OwnerProfileEditPage.jsx`, `userService.js` |

## Minggu 3 — 5/5 ✅

| # | Item | Status | Bukti |
|---|---|---|---|
| 7 | Integrasi seluruh halaman ke REST API Back-End via Axios | ✅ | `authService.js`, `expenseService.js`, `userService.js`, `notificationService.js`, dan `scanService.js` sudah menggunakan `api` (`USE_MOCK` toggle) |
| 8 | Search nama pengeluaran + Filter gabungan (tahun, bulan, minggu, hari, kategori) + tombol Reset Filter | ✅ | `ReportsPage.jsx` mendukung `search`, `category`, periode (`daily`/`weekly`/`monthly`), picker tanggal, dan `resetFilters()` ke `expenseService.list` |
| 9 | Fitur Export PDF pada halaman Laporan Admin & Owner | ✅ | `ExportPdfPage.jsx` (`@media print` A4 portrait, rekap kategori, rincian transaksi & barang, tombol `Ekspor PDF`) dan tautan dari `ReportsPage.jsx` |
| 10 | Grafik pengeluaran, ikon Notifikasi di Top Nav, & widget prediksi/rekomendasi DS di Dashboard | ✅ | Ikon Notifikasi di `TopNav.jsx`, `StreamlitBeranda` di `DashboardPage.jsx` menampilkan metrik, pantauan harga, grafik analitik, serta kontrol periode/kategori |
| 11 | Indikator status UI (loading spinner, toast sukses, pesan error ramah pengguna saat OCR/simpan data) | ✅ | `DashboardPage.jsx` (overlay *loading* analitik & Admin), `ScanNotaPage.jsx`, `ManualInputPage.jsx`, `ExpenseDetailPage.jsx`, `EditExpensePage.jsx`, `ReportsPage.jsx`, dan `UsersPage.jsx` menampilkan toast sukses/error spesifik serta *loading state* |

## Minggu 4 — 0/2 ⬜

| # | Item | Status | Bukti |
|---|---|---|---|
| 12 | Uji tampilan responsif smartphone & laptop (alur catat nota < 90 detik) | ⬜ | Belum diuji langsung di smartphone & laptop sambil mengukur waktu alur catat nota < 90 detik |
| 13 | Perbaikan bug tampilan bersama tim saat sesi QA dan demo UMKM | ⬜ | Menunggu sesi QA tim dan demo bersama Lapis Labu Samarinda |

## Main Quest — 10/10 🔄

| # | Item | Status |
|---|---|---|
| 14 | Menyelesaikan satu masalah UMKM yang jelas untuk pengguna yang spesifik | ✅ |
| 15 | Memiliki minimal 2 fitur utama yang menjawab masalah tersebut | ✅ |
| 16 | Memberikan hasil yang sesuai dengan aksi atau input pengguna | ✅ |
| 17 | Memberi tanda yang jelas saat aksi berhasil, gagal, atau sedang diproses | ✅ |
| 18 | Mudah digunakan pelaku UMKM dengan panduan yang jelas | ✅ |
| 19 | Dapat diakses publik secara online melalui browser, termasuk di ponsel | ✅ |
| 20 | Front-end dan Back-end dibangun terpisah (decoupled) dan saling terhubung melalui networking call | ✅ |
| 21 | Front-end dibangun dengan module bundler (seperti Vite atau Webpack) | ✅ |
| 22 | Antarmuka menggunakan CSS framework dan UI component modern | ✅ |
| 23 | Networking calls menggunakan Axios | ✅ |

## Side Quest — 3/3 ✅

| # | Item | Status |
|---|---|---|
| 24 | Hasil tim Data Science (dasbor, prediksi, atau rekomendasi) tampil pada fitur yang relevan | ✅ |
| 25 | Mockup dibuat sebelum pengembangan | ✅ |
| 26 | Antarmuka responsif dengan keputusan desain yang jelas, bukan sekadar mengikuti template umum | ✅ |
