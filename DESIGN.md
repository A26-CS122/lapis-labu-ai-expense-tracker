# Keputusan Desain | Si Lapis Labu (Lapis Labu AI Expense Tracker)

## Ringkasan

Antarmuka **Si Lapis Labu** (*Lapis Labu AI Expense Tracker*) dirancang sebelum tahap pengembangan menggunakan **Figma** dengan sistem desain bernama **Warm Artisanal Ledger**. Desain ini dibuat khusus untuk kebutuhan pencatatan keuangan harian **UMKM Lapis Labu Samarinda**—mengutamakan kecepatan input (< 90 detik), keterbacaan nominal Rupiah, serta adaptasi penuh antara penggunaan ponsel di lapangan (Admin) dan layar desktop untuk pemantauan bisnis (Owner).

- **Tautan Prototype Figma:** [Lihat Prototype UI/UX Si Lapis Labu Samarinda](https://www.figma.com/proto/l6CKurut6G1vNh5bhOtmw5/Lapis-Labu-Samarinda?node-id=310-14282&p=f&t=bi9ZH09ELmC52jqo-1&scaling=min-zoom&content-scaling=fixed&page-id=1%3A4&starting-point-node-id=310%3A14282&show-proto-sidebar=1)

- **Tautan Mockup Figma:** [Desain UI/UX Lapis Labu Samarinda](https://www.figma.com/design/l6CKurut6G1vNh5bhOtmw5/Lapis-Labu-Samarinda?node-id=1-4&t=6L3jcRDR4HxFmC72-1)

## 1. Brand & Style (*Warm Artisanal Ledger*)

Alih-alih menggunakan template dasbor generik berwarna biru/abu-abu korporat, Si Lapis Labu mengusung konsep **Warm Artisanal Ledger** yang memadukan:

- **Nuansa hangat kuliner lokal:** terinspirasi dari warna labu kuning (*pumpkin*), daun pandan (*leaf*), dan adonan krim (*cream*) khas produk Lapis Labu Samarinda, termasuk galeri foto varian produk pada halaman login (`LoginPage.jsx`).
- **Kejelasan buku kas digital (*ledger*):** tata letak bersih dengan kontras tinggi pada tanggal, nama toko, jumlah item, dan total nominal Rupiah agar Admin dan Owner dapat memindai data dalam hitungan detik.

## 2. Colors (Token Warna & Tema)

Seluruh token warna didefinisikan di `src/index.css` (`@theme`) dan mendukung **Light Mode** maupun **Dark Mode** secara konsisten (hasil uji kontras WCAG AA tercatat di `docs/USABILITY-AND-KPI-LOG.md` bagian 9.1):

| Token | Nilai Hex | Peran & Penggunaan |
|---|---|---|
| `--color-pumpkin` | `#f28c28` | Warna utama (*primary action*): tombol CTA, tombol Pindai Nota, indikator menu aktif, serta sorotan grafik batang. |
| `--color-leaf` | `#4c8c3f` | Warna status positif: lencana terverifikasi, notifikasi sukses, dan kartu rekomendasi penghematan. |
| `--color-cream` | `#fff8ec` | Latar kanvas utama pada *Light Mode* untuk mengurangi silau putih murni saat digunakan lama. |
| `--color-charcoal` | `#2b2b2b` | Warna teks utama di *Light Mode* dan latar kanvas utama pada *Dark Mode*. |
| `--color-charcoal-card` | `#363636` | Permukaan kartu (*card surface*) dan panel navigasi pada *Dark Mode*. |
| `--color-danger` | `#d64545` | Penanda error validasi (contoh: kredensial login salah, foto nota buram) dan aksi hapus. |

## 3. Typography

- **Font Utama:** `Inter Variable` (`@fontsource-variable/inter`) dipilih karena keterbacaannya tinggi pada ukuran kecil (detail item nota) maupun angka besar (total pengeluaran).
- **Hierarki Informasi:** Judul halaman dan total nominal menggunakan bobot tegas (*semibold/bold*) agar mata langsung tertuju pada angka kunci terlebih dahulu, diikuti metadata sekunder (tanggal, pencatat, nama toko) dengan warna yang lebih lembut.

## 4. Layout, Spacing & Keputusan Desain Responsif

Tata letak aplikasi beradaptasi secara struktural berdasarkan ukuran layar dan peran pengguna (`Admin` vs `Owner`), bukan sekadar mengecilkan tampilan desktop:

- **Navigasi Adaptif (`AppLayout.jsx`, `Sidebar.jsx`, `BottomNav.jsx`):**
  - **Desktop (`>= 1280px` / `xl`):** Menggunakan `Sidebar` di sisi kiri yang dapat diciutkan (`w-64` ↔ `w-20`, tersimpan di `localStorage`) dan `TopNav` di bagian atas.
  - **Mobile & Tablet (`< 1280px`):** `Sidebar` disembunyikan dan digantikan oleh `BottomNav` di bagian bawah agar mudah dioperasikan satu tangan di ponsel.
  - **Tombol Pindai Menonjol untuk Admin:** Pada `BottomNav` milik **Admin** (5 menu), tombol **Pindai** ditempatkan di tengah sebagai tombol lingkaran melayang (`h-16 w-16 rounded-full bg-pumpkin`) agar aksi paling sering dipakai saat memegang struk belanja dapat langsung dijangkau ibu jari. Pada **Owner** (4 menu), navigasi disederhanakan ke *Beranda*, *Laporan*, *Pengguna*, dan *Profil*.
- **Alur Pindai Nota Khusus Perangkat (`ScanNotaPage.jsx`):**
  - Pada ponsel, antarmuka (`ScanMobile.jsx`) memprioritaskan akses kamera belakang langsung (`useCamera`) dengan kontrol lampu kilat (*torch*).
  - Pada desktop, antarmuka (`ScanDesktop.jsx`) memprioritaskan unggah berkas gambar nota.
- **Pembatasan Tampilan Berdasarkan Peran:**
  - **Owner** melihat *Dashboard Analitik* (`StreamlitBeranda`) dengan sinkronisasi tema Light/Dark otomatis dan halaman *Laporan* berstatus *read-only* (dilengkapi catatan bahwa hanya Admin yang dapat mengubah/menghapus data).
  - **Admin** melihat ringkasan pengeluaran operasional harian, akses cepat *Pindai Nota* / *Input Manual*, dan pusat *Notifikasi*.

## 5. Elevation, Depth & Shapes

- **Shapes:** Kartu dan kontainer menggunakan sudut membulat lembut (`rounded-2xl`), tombol aksi utama menggunakan `rounded-xl` atau `rounded-full` (*pill/circle* untuk CTA Pindai dan lencana kategori), memberikan kesan ramah dan modern.
- **Elevation & Depth:** Pemisahan antar-kartu mengandalkan kombinasi warna permukaan (`white` di atas `cream` pada *Light Mode*; `charcoal-card` di atas `charcoal` pada *Dark Mode*), garis tepi tipis (`ring-1 ring-black/5` / `ring-white/10`), serta bayangan halus tanpa garis batas (*border*) yang berat.

## 6. Komponen Terstandar (*Design System Components*)

Seluruh komponen di `src/components/` dibangun mengikuti spesifikasi pada Figma *Warm Artisanal Ledger*:

| Kelompok Komponen | Implementasi di Kode | Fungsi Utama |
|---|---|---|
| **Buttons** | `src/components/ui/Button.jsx` | Variasi tombol utama (`pumpkin`), sekunder, *ghost*, dan *danger* dengan status *disabled/loading*. |
| **Badges & Category Chips** | `Card.jsx`, `CategoryIcon.jsx` | Lencana kategori (`Bahan Baku`, `Kemasan`, `Operasional`, `Lainnya`) dan status terverifikasi (`leaf`). |
| **Numeric Input Fields & Form** | `Field.jsx`, `DateField.jsx`, `ExpenseForm.jsx` | Input nominal, kuantitas, tanggal, serta validasi langsung dengan pesan error di bawah kolom. |
| **Expense Cards & Transaction** | `DashboardPage.jsx`, `ReportsPage.jsx`, `ExpenseDetailPage.jsx` | Kartu ringkasan periode, baris riwayat transaksi dengan jumlah item, dan pratinjau lampiran foto nota. |
| **Checkbox, Dialog & Feedback** | `ConfirmDialog.jsx`, `Feedback.jsx`, `ToastContext.jsx` | Konfirmasi aksi destruktif, *empty state*, *error banner*, dan *toast* status berhasil/gagal. |

## 7. State Umpan Balik & Aksesibilitas Visual

- **Status Jelas pada Setiap Aksi:** Setiap alur kritis memiliki state khusus yang sudah dirancang sejak di Figma—seperti state *Login Gagal* (banner merah `danger` dengan pesan spesifik), *Splash Screen*, *loading overlay* saat OCR/sinkronisasi data, serta fallback ke *Input Manual* apabila layanan AI gagal membaca struk.
- **Light & Dark Mode:** Pengalih tema tersedia di halaman Login dan `TopNav` (`ThemeContext.jsx`), menjaga kenyamanan penggunaan baik di ruangan terang (toko/pasar) maupun malam hari saat rekap harian.