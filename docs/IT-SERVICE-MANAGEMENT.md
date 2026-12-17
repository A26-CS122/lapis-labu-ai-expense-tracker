# Manajemen Layanan TI & SLA | Si Lapis Labu (Lapis Labu AI Expense Tracker)

## Ringkasan

Dokumen ini berisi dokumentasi Manajemen Layanan Teknologi Informasi (ITSM) berbasis kerangka **ITIL 4** pada proyek capstone Si Lapis Labu, disusun untuk memenuhi konversi mata kuliah Manajemen Layanan TI. Isinya mencakup konteks layanan dan *Service Value System* (SVS), katalog layanan, desain teknis layanan, transisi dan kontrol perubahan, operasi layanan dan klasifikasi insiden, rancangan SLA/OLA dan *service desk*, serta indikator peningkatan layanan berkelanjutan (*Continual Improvement*).

## 1. Konteks Layanan dan Kerangka ITIL 4

SI Lapis Labu merupakan aplikasi pencatatan pengeluaran operasional untuk membantu Admin Operasional memasukkan transaksi dan Pemilik memantau rekap pengeluaran secara *real-time*. Nilai layanan (*value*) yang dituju adalah pencatatan yang lebih terstruktur, cepat (**60 detik**, di bawah target 90 detik), kemudahan penelusuran transaksi, serta ketersediaan informasi pengeluaran untuk evaluasi operasional.

Pihak terkait:
- **Pemilik (Owner):** Ibu Oktifani Puji Fitriani — penerima informasi dan pengambil keputusan.
- **PIC Operasional:** Mba Tina — pengawas alur pencatatan harian dan penghubung ke tim.
- **Admin Operasional:** pengguna utama yang mencatat dan memverifikasi transaksi.
- **Tim Pengembang (Tim Labubu A26-CS122):** pihak yang membangun, mengintegrasikan, melakukan *deployment*, dan menangani gangguan teknis aplikasi.

Pendekatan **ITIL 4** diterapkan melalui *Service Value System* (SVS), *Service Value Chain*, *guiding principles*, *governance*, *service management practices*, dan *continual improvement*.

## 2. Katalog Layanan TI

| Layanan | Pengguna | Input | Output | Bukti Implementasi |
|---|---|---|---|---|
| **Login & Pengelolaan Akses** | Admin, Owner | Email & password | Token JWT & akses berbasis peran (RBAC) | `backend/src/middlewares/authenticate.js`, `authorize.js` |
| **Pencatatan Manual** | Admin | Tanggal, toko, item, nominal, kategori, foto (opsional) | Data pengeluaran tersimpan di PostgreSQL | `ManualInputPage.jsx`, `POST /api/v1/expenses` |
| **Pemindaian Nota AI (OCR & Klasifikasi)** | Admin | Foto nota (`JPG`/`PNG`, maks 10 MB di FE/BE, maks 5 MB di AI) | Hasil ekstraksi Gemini & prediksi kategori `LinearSVC` | `ScanNotaPage.jsx`, `POST /api/v1/expenses/scan`, `genai/` |
| **Pengelolaan Transaksi & Ekspor PDF** | Admin (tulis), Owner (*read-only*) | Filter periode/kategori, pencarian, ubah/hapus | Riwayat transaksi & dokumen PDF A4 | `ReportsPage.jsx`, `ExportPdfPage.jsx` |
| **Dashboard Analitik Real-Time** | Owner | Koneksi langsung ke PostgreSQL Supabase | KPI, tren biaya, pantauan harga > 10%, anomali Z-Score | `data-science/streamlit-app/dashboard.py` |
| **Notifikasi & Pengingat** | Admin | Jadwal pengingat & nota tanpa foto | Pesan pengingat & suara notifikasi | `notification.service.js`, `NotificationContext.jsx` |
| **Manajemen Pengguna** | Owner | Data akun staf | Tambah/ubah/nonaktifkan akun | `UsersPage.jsx`, `/api/v1/users` |

## 3. Desain Teknis & Arsitektur Layanan

| Komponen | Teknologi | Platform Hosting | Peran Layanan |
|---|---|---|---|
| **Front-End** | React 19, Vite 8, Tailwind CSS 4 | Vercel | Antarmuka web responsif Admin & Owner |
| **Back-End REST API** | Node.js, Express 5, Joi, JWT, bcrypt | Railway | Gerbang API `/api/v1`, validasi, autentikasi, orkestrasi |
| **Layanan AI (OCR & NLP)** | Python 3, FastAPI, Gemini API, `TF-IDF + LinearSVC` | Railway | Ekstraksi teks nota & klasifikasi kategori |
| **Dashboard Analitik** | Streamlit, Plotly, Pandas, `psycopg2` | Streamlit Community Cloud | Visualisasi KPI & peringatan dini untuk Owner |
| **Database & Storage** | PostgreSQL (6 tabel) & Bucket `gambar_nota` | Supabase | Penyimpanan persisten data & foto nota |

**Endpoint Pemantauan Kesehatan Layanan:**
- `GET /api/v1/health` — memeriksa ketersediaan server Back-End.
- `GET /api/v1/health/db` — memeriksa konektivitas database PostgreSQL Supabase.
- Tabel `ai_logs` — mencatat status panggilan layanan AI (`success`, `failed`, `timeout`), pesan error, dan durasi.

## 4. Transisi Layanan (Kontrol Perubahan & Rilis)

Perubahan dibawa dari lingkungan pengembangan ke produksi melalui tahapan:
1. Pengembangan pada *branch* Git di repositori `A26-CS122/lapis-labu-ai-expense-tracker`.
2. Pengujian API menggunakan koleksi Postman di `backend/postman/` dan pengujian alur antarmuka.
3. Pengelolaan variabel lingkungan (*environment variables*) terpisah pada masing-masing platform tanpa mengekspos kunci rahasia.
4. *Deployment* otomatis ke Vercel, Railway, dan Streamlit Community Cloud.
5. Pemeriksaan pascarilis menggunakan tautan produksi pada `README.md`.

## 5. Operasi Layanan & Klasifikasi Insiden

| Jenis | Contoh | Tindakan Penanganan Awal |
|---|---|---|
| **Permintaan Layanan** | Bantuan penggunaan fitur atau pembuatan akun baru | Catat kebutuhan; Owner membuat akun melalui menu **Pengguna** |
| **Insiden Akses** | Pengguna gagal login atau akun terkunci sementara (429) | Periksa kredensial, status aktif akun, dan tunggu jeda *rate limit* (`loginLimiter.js`) |
| **Insiden Transaksi** | Data pengeluaran gagal disimpan | Periksa pesan validasi Joi, status API (`/health`), dan koneksi database (`/health/db`) |
| **Insiden Pemindaian AI** | Foto buram, bukan nota (422), ukuran > 5 MB di layanan AI, atau *timeout* | Arahkan pengguna langsung ke *fallback* **Input Manual** agar pencatatan tidak terhenti |
| **Insiden Laporan/Dashboard** | Rekap tidak tampil atau belum berubah | Periksa filter periode/kategori dan refresh otomatis Streamlit (tiap 5 detik) |

## 6. Rancangan SLA, OLA, dan Service Desk

### 6.1 Rancangan SLA Internal (Usulan Kesepakatan dengan UMKM)

| Parameter | Target Usulan | Keterangan |
|---|---|---|
| **Jam Dukungan** | Senin–Jumat, jam kerja (WITA) | Melalui kontak ketua tim |
| **Respons Insiden Prioritas Tinggi** (aplikasi tidak bisa diakses / gagal simpan) | Maksimal 1 hari kerja | Target respons awal |
| **Respons Insiden Normal** (tampilan / panduan penggunaan) | Maksimal 2 hari kerja | Target respons awal |
| **Kelangsungan Pencatatan Saat AI Gagal** | Tersedia segera via **Input Manual** | *Fallback* bawaan aplikasi |
| **Pemeliharaan Terencana** | Diberitahukan minimal 1 hari sebelumnya | Melalui WhatsApp kepada PIC |

### 6.2 Rancangan OLA Internal Tim

| Peran Tim | Tanggung Jawab Layanan |
|---|---|
| **Full-Stack Developer** | Ketersediaan Front-End (Vercel), Back-End API (Railway), database & storage (Supabase) |
| **Next-Gen AI Engineer** | Layanan FastAPI OCR Gemini, model klasifikasi `LinearSVC`, dan pemantauan kuota AI |
| **Data Science Specialist** | Ketersediaan Dashboard Streamlit, validitas kueri analitik, dan konsistensi data |

### 6.3 Alur Service Desk Sederhana

1. Pemilik atau Admin melaporkan kendala kepada ketua tim (**Khairunisa Aprilia**).
2. Laporan dicatat (waktu, pelapor, fitur, uraian, dan tangkapan layar bila ada).
3. Laporan diklasifikasikan sebagai permintaan layanan atau insiden.
4. PIC teknis terkait memeriksa log (`audit.service.js`, `ai_logs`, log platform) dan melakukan perbaikan.
5. Tim menguji kembali fitur yang terdampak.
6. Ketua tim mengonfirmasi penyelesaian kepada Pemilik/PIC.

## 7. Pengukuran & Peningkatan Layanan Berkelanjutan (*Continual Improvement*)

| Indikator Layanan | Target | Hasil (Selaras `IT-GOVERNANCE.md` & `USABILITY-AND-KPI-LOG.md`) |
|---|---|---|
| **Waktu pencatatan satu transaksi** | < 90 detik | **60 detik** (`TC-067`) |
| **Akurasi baca nominal & tanggal** | ≥ 80% | **100%** untuk nota jelas; nota buram/bukan nota/PDF divalidasi & *fallback* ke input manual (`TC-009`) |
| **Keberhasilan tugas pengguna** | Semua tugas berhasil | **Berhasil & dipahami** (`TC-072`) |
| **Ketersediaan *fallback* OCR** | Tersedia | Aktif melalui formulir **Input Manual** |

### Daftar Pemantauan Peningkatan (*CSI Register*)

| ID | Aspek | Deskripsi | Status |
|---|---|---|---|
| **CSI-01** | Validasi hasil OCR | Hasil ekstraksi AI dapat diperiksa & dikoreksi Admin sebelum disimpan | **Diterapkan** |
| **CSI-02** | Penyeragaman batas ukuran foto | Front-End/Back-End menerima maks 10 MB, sedangkan Layanan AI menolak > 5 MB | **Tercatat** |
| **CSI-03** | Pemantauan ketersediaan | Endpoint `/health`, `/health/db`, dan tabel `ai_logs` tersedia untuk pengecekan status | **Diterapkan** |