# Arsitektur | Si Lapis Labu (Lapis Labu AI Expense Tracker)

Dokumen ini menjelaskan susunan sistem secara singkat: apa saja layanannya, bagaimana saling terhubung, dan ke mana data mengalir. Detail tiap bagian ada di README masing-masing folder, [DESIGN.md](./DESIGN.md), [docs/SECURITY.md](./docs/SECURITY.md), dan folder `docs/`.

## 1. Gambaran Umum

Aplikasi dibagi menjadi layanan yang berdiri sendiri (*decoupled*) dan berkomunikasi lewat HTTP.

| Layanan | Folder | Teknologi | Platform | Tugas |
|---|---|---|---|---|
| Front-End | `frontend/` | React 19, Vite 8, Tailwind CSS 4, Axios | Vercel | Tampilan untuk Admin dan Owner |
| Back-End | `backend/` | Node.js, Express 5, Joi, JWT | Railway | REST API `/api/v1`: login, CRUD, validasi, penghubung ke layanan lain |
| Layanan AI | `genai/` | Python, FastAPI, Gemini API, scikit-learn | Railway | OCR foto nota dan klasifikasi kategori |
| Dashboard | `data-science/streamlit-app/` | Streamlit, Plotly, pandas | Streamlit Community Cloud | Dashboard analitik untuk Owner |
| Database & Storage | `deploy/` | PostgreSQL, Supabase Storage | Supabase | Data transaksi dan foto nota |

## 2. Diagram Sistem

```mermaid
flowchart LR
    U[Admin / Owner<br/>browser] --> FE[Front-End<br/>React + Vite<br/>Vercel]
    FE -- "HTTPS /api/v1<br/>JWT" --> BE[Back-End<br/>Express<br/>Railway]
    BE -- "SQL (pg)" --> DB[(PostgreSQL<br/>Supabase)]
    BE -- "upload foto" --> ST[(Storage<br/>bucket gambar_nota)]
    BE -- "HTTP<br/>scan-nota, klasifikasi" --> AI[Layanan AI<br/>FastAPI<br/>Railway]
    AI -- "OCR" --> GM[Google Gemini API]
    AI --- ML[[Model TF-IDF + LinearSVC<br/>.joblib]]
    BE -. "opsional<br/>DS_SERVICE_URL" .-> DS[Layanan prediksi DS]
    DB -- "DATABASE_URL<br/>baca langsung" --> SL[Dashboard Streamlit]
    SL -- "iframe embed<br/>khusus Owner" --> FE
```

Aturan penting:

- Front-End hanya memanggil Back-End. Layanan AI dan Data Science tidak dipanggil langsung dari browser.
- Dashboard Streamlit membaca database langsung, lalu ditampilkan di Front-End lewat embed (`StreamlitBeranda`).
- Kunci rahasia (`DATABASE_URL`, `JWT_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`) hanya ada di server, tidak pernah di Front-End.

## 3. Front-End

- Single-Page Application, semua rute di bawah `BrowserRouter` (`src/App.jsx`), halaman dimuat dengan `React.lazy`.
- Rute dijaga oleh `ProtectedRoute`, `PublicOnlyRoute`, dan `RoleRoute` (`components/routing/RouteGuards.jsx`).
- Semua panggilan API lewat satu instance Axios (`lib/axios.js`): token Bearer disisipkan otomatis dan respons `401` memicu logout.
- Sesi login (JWT) disimpan di `localStorage`.
- Ada mode *mock* (`VITE_USE_MOCK=true`) supaya tampilan bisa dicoba tanpa Back-End.
- Layout responsif: Sidebar + TopNav di layar `>= 1280px`, BottomNav di layar lebih kecil. Pindai nota punya tampilan terpisah (`ScanDesktop`, `ScanMobile`).

Lapisan di dalam `src/`:

| Lapisan | Folder | Peran |
|---|---|---|
| Halaman | `pages/` | Satu file per layar |
| Komponen | `components/` | `ui/` (komponen dasar), `layout/`, `expense/`, `scan/`, dll. |
| Layanan | `services/` | Pemanggil API per topik (`authService`, `expenseService`, `scanService`, ...) |
| State global | `context/` | Auth, Theme, Toast, Notification |
| Bantuan | `hooks/`, `lib/` | `useCamera`, `useQuery`, format Rupiah, validator, dll. |

## 4. Back-End

Alur request: `route → authenticate → authorize(peran) → validate (Joi) → controller → service / database`.

| Lapisan | Folder | Isi |
|---|---|---|
| Routes | `src/routes/` | Memetakan URL ke controller dan memasang middleware |
| Middlewares | `src/middlewares/` | JWT, peran, validasi, upload (multer), rate limit, batas login, header keamanan, error handler |
| Controllers | `src/controllers/` | Logika per grup endpoint |
| Services | `src/services/` | `ai.service` (ke FastAPI), `ds.service` (ke layanan prediksi), `storage.service` (Supabase Storage), `notification.service`, `audit.service` |
| Validations | `src/validations/` | Skema Joi |
| Config | `src/config/db.js` | Koneksi PostgreSQL (`pg` Pool) |

Grup endpoint (semua di bawah `/api/v1`):

| Grup | Path | Akses |
|---|---|---|
| Health | `/health`, `/health/db` | Publik |
| Autentikasi | `/auth` | Login publik |
| Profil | `/profile` | Admin, Owner |
| Kategori | `/categories` | Admin, Owner |
| Pengeluaran | `/expenses` | Admin (tulis), Admin dan Owner (baca) |
| Pengguna | `/users` | Owner |
| Notifikasi | `/notifications` | Admin |

Spesifikasi lengkap ada di `backend/docs/api-contract.md`.

## 5. Layanan AI (FastAPI)

Dipanggil hanya oleh Back-End.

| Endpoint | Fungsi |
|---|---|
| `GET /` | Health check |
| `POST /api/klasifikasi` | Memprediksi kategori satu item dari teks |
| `POST /api/scan-nota` | Membaca foto nota, lalu mengklasifikasikan tiap item |
| `GET /docs` | Swagger UI |

Cara kerja `scan-nota`:

1. Gambar diperbaiki orientasinya, diperkecil maksimal 1024 × 1024, dan kontrasnya dinaikkan.
2. Gambar dikirim ke Gemini dengan *structured output* (skema JSON) dan contoh *few-shot*. Jika model utama sibuk, dicoba model cadangan secara berurutan.
3. Foto yang bukan nota ditolak dengan HTTP `422`.
4. Nama tiap item dibersihkan (`clean_text`), lalu diklasifikasikan oleh model TF-IDF + LinearSVC (`models/model_klasifikasi_pengeluaran.joblib`) ke 4 kategori: `Bahan Baku`, `Kemasan`, `Operasional`, `Lainnya`. Teks yang tidak dikenali kosakata model otomatis jadi `Lainnya`.

## 6. Data Science

| Bagian | Fungsi |
|---|---|
| `data-analysis/` | Pembersihan dan EDA. Menghasilkan dataset bersih (1.000 baris × 24 kolom) yang dipakai untuk seed database dan pelatihan model |
| `machine-learning/` | Model prediksi pengeluaran (Linear Regression vs Random Forest, disimpan `.joblib`) serta logika anomali dan pantauan harga |
| `streamlit-app/` | Dashboard: KPI, tren mingguan/harian, pantauan harga 25 item rutin (peringatan kenaikan > 10%), deteksi anomali (Z-Score), refresh otomatis tiap 5 detik |
| `docs/` | Rumusan masalah, kamus data, kesepakatan format data antar-tim |

Dashboard membaca database lewat `DATABASE_URL` (`psycopg2`). Hasil analisisnya sampai ke pengguna lewat embed di halaman Beranda Owner.

## 7. Database & Storage

PostgreSQL di Supabase, 6 tabel. Skrip ada di `deploy/sql/` dan dijalankan berurutan (`001` skema, `002` seed user, `003` seed pengeluaran).

```mermaid
erDiagram
    user ||--o{ pengeluaran : mencatat
    user ||--o{ ai_logs : memicu
    pengeluaran ||--o{ detail_pengeluaran : punya
    produk ||--o{ detail_pengeluaran : dipakai
    kategori_barang ||--o{ produk : mengelompokkan
```

| Tabel | Fungsi |
|---|---|
| `user` | Akun dengan peran `Admin` atau `Owner` (password di-hash bcrypt) |
| `kategori_barang` | 4 kategori baku |
| `produk` | Item belanja: nama, harga satuan, jumlah, subtotal |
| `pengeluaran` | Nota: toko, tanggal, total, catatan, nama file lampiran |
| `detail_pengeluaran` | Penghubung nota dan item |
| `ai_logs` | Riwayat panggilan AI: hasil, status (`success`/`failed`/`timeout`), pesan error, durasi |

Foto nota disimpan di bucket Supabase Storage `gambar_nota` (cadangan: folder `uploads/` jika Supabase tidak diisi).

## 8. Alur Utama

### 8.1 Login dan hak akses

1. Pengguna mengirim email dan password ke `POST /auth/login`.
2. Back-End memeriksa hash bcrypt, lalu mengembalikan JWT.
3. Front-End menyimpan token dan mengarahkan sesuai peran. Setiap request berikutnya membawa token.

| Peran | Bisa |
|---|---|
| Admin | Pindai nota, input manual, ubah/hapus pengeluaran, laporan, notifikasi |
| Owner | Dashboard analitik, laporan (hanya baca) dan ekspor PDF, kelola pengguna |

### 8.2 Pindai nota (Admin)

```mermaid
sequenceDiagram
    participant A as Admin (FE)
    participant B as Back-End
    participant AI as Layanan AI
    participant G as Gemini
    participant D as Supabase
    A->>B: POST /expenses/scan (foto)
    B->>B: validasi tipe dan ukuran
    B->>AI: POST /api/scan-nota
    AI->>G: baca nota
    G-->>AI: toko, tanggal, item, total
    AI->>AI: klasifikasi tiap item
    AI-->>B: hasil
    B->>D: simpan foto, catat ai_logs
    B-->>A: hasil OCR
    A->>A: periksa / koreksi (lengkapi harga satuan & jumlah)
    A->>B: POST /expenses (simpan nota)
    B->>D: simpan pengeluaran, produk, detail
```

Jika AI gagal atau lambat, Back-End membalas pesan jelas dan Front-End mengarahkan Admin ke Input Manual. Target waktu pencatatan: di bawah 90 detik per nota (hasil uji: **60 detik**).

### 8.3 Dashboard Owner

Owner membuka Beranda → Front-End menampilkan dashboard Streamlit lewat embed → Streamlit membaca database → data baru dari Admin muncul setelah refresh otomatis.

## 9. Penanganan Error dan Keamanan

- Kegagalan layanan AI/DS ditangkap sebagai `AiError`/`DsError` (timeout, layanan mati, kuota) dan diteruskan lewat `errorHandler` dengan pesan yang bisa dibaca pengguna.
- Layanan AI dan prediksi DS bersifat opsional: jika mati, aplikasi tetap bisa dipakai lewat input manual.
- Validasi dua lapis: validator di Front-End dan Joi di Back-End.
- Upload: tipe file diperiksa dari isinya (JPG/PNG), ukuran dibatasi.
- Login dibatasi (percobaan gagal per IP dan email), ada rate limit per IP dan header keamanan. Detail di [docs/SECURITY.md](./docs/SECURITY.md) dan `backend/docs/catatan-keamanan.md`.
- CORS diatur lewat `CORS_ORIGIN`.

## 10. Deployment dan Konfigurasi

| Layanan | Platform | Variabel penting |
|---|---|---|
| Front-End | Vercel | `VITE_API_BASE_URL`, `VITE_DASHBOARD_URL` |
| Back-End | Railway | `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`, `AI_SERVICE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `STORAGE_BUCKET_NAME` |
| Layanan AI | Railway (`Procfile`: uvicorn) | `GEMINI_API_KEY`, `ALLOWED_ORIGINS` |
| Dashboard | Streamlit Community Cloud | `DATABASE_URL`, `LAPORAN_PAGE_URL`, `AUTOREFRESH_MS` |
| Database | Supabase | Dijalankan lewat skrip di `deploy/sql/` |

Menjalankan lokal (urutan port): Back-End `3000`, Layanan AI `8000`, Dashboard `8501`, Front-End `5173`. Salin `.env.example` menjadi `.env` di tiap folder.

## 11. Keputusan Arsitektur

| Keputusan | Alasan |
|---|---|
| Front-End dan Back-End dipisah | Bisa di-deploy dan diuji sendiri-sendiri |
| AI dan DS hanya lewat Back-End | Kunci API tidak bocor, semua akses lewat satu pintu (login dan validasi), hasil AI bisa dicatat di `ai_logs` |
| Dashboard langsung ke database | Data selalu terbaru tanpa perlu endpoint tambahan |
| Layanan AI dan DS opsional | Aplikasi tetap jalan saat layanan itu mati |
| Platform free tier (Vercel, Railway, Supabase, Streamlit Cloud) | Sesuai kebutuhan dan anggaran tim capstone |

## 12. Keterbatasan yang Diketahui

- Model prediksi pengeluaran (regresi) masih lemah: `R²` mendekati nol/negatif pada data uji (`docs/DECISION-SUPPORT.md`), jadi dipakai sebagai perkiraan kasar saja.
- Data transaksi sebagian berupa data *dummy* (dibedakan lewat kolom `sumber_data`).
- Endpoint `GET /expenses/insights` memanggil layanan prediksi DS (`DS_SERVICE_URL`). Jika belum dikonfigurasi, insight tetap tampil berupa rekomendasi berbasis data tanpa angka prediksi.
- Waktu OCR bergantung pada Gemini dan kestabilan sinyal internet. Back-End membatasi waktu tunggu lewat `AI_TIMEOUT_MS`; jika terlewati, Admin diminta mengisi manual.
- Batas ukuran foto berbeda: Front-End dan Back-End menerima sampai 10 MB, sedangkan Layanan AI menolak di atas 5 MB.