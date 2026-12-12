# Back-End | Lapis Labu AI Expense Tracker

## Deskripsi Pengerjaan

Back-end adalah REST API yang melayani aplikasi web Si Lapis Labu. Ia berdiri terpisah dari front-end (React) dan dihubungkan lewat HTTP. Semua panggilan ke layanan AI dan Data Science lewat back-end, tidak langsung dari front-end.

Yang dikerjakan back-end:

- **Autentikasi dan hak akses:** login JWT dengan dua peran, `Admin` (mencatat pengeluaran) dan `Owner` (melihat laporan dan mengelola pengguna).
- **CRUD pengeluaran:** nota, item belanja, kategori, pencarian, filter periode, ringkasan, dan ekspor PDF.
- **Pindai nota:** foto nota diunggah, dikirim ke layanan AI (OCR dan klasifikasi kategori), hasilnya dicatat ke tabel `ai_logs`.
- **Insight dan prediksi:** menggabungkan data pengeluaran dengan layanan prediksi dari tim Data Science.
- **Notifikasi admin:** pengingat, ringkasan harian, dan nota tanpa foto.
- **Keamanan dasar:** validasi input, pembatasan percobaan login, pembatasan permintaan, dan header keamanan.

Semua endpoint berawalan `/api/v1`.

| Grup | Path | Peran |
|---|---|---|
| Health | `/api/v1/health`, `/api/v1/health/db` | Publik |
| Autentikasi | `/api/v1/auth` | Publik (login), login wajib (logout) |
| Profil | `/api/v1/profile` | Admin, Owner |
| Kategori | `/api/v1/categories` | Admin, Owner |
| Pengeluaran | `/api/v1/expenses` | Admin (tulis), Admin dan Owner (baca) |
| Pengguna | `/api/v1/users` | Owner |
| Notifikasi | `/api/v1/notifications` | Admin |

Detail request dan response ada di [API Contract](https://github.com/A26-CS122/lapis-labu-ai-expense-tracker/blob/main/backend/docs/api-contract.md).

## Struktur Proyek Back-End

```
backend/
├── server.js
├── package.json
├── nodemon.json
├── .env.example
├── .gitignore
├── src/
│   ├── app.js
│   ├── config/
│   ├── routes/
│   ├── controllers/
│   ├── middlewares/
│   ├── validations/
│   ├── services/
│   └── utils/
├── test/
├── postman/
└── docs/
```

### File di root `backend/`

| File | Isi |
|---|---|
| `server.js` | Titik masuk. Memuat `.env` dan menjalankan server di `PORT` (bawaan 3000). |
| `package.json` | Daftar dependensi dan skrip. `npm run dev` menjalankan server dengan nodemon. |
| `nodemon.json` | Pengaturan nodemon: memantau `src` dan `server.js`, mengabaikan `data`, `uploads`, `logs`. |
| `.env.example` | Contoh variabel lingkungan: database, JWT, CORS, URL layanan AI dan DS, Supabase, batas unggahan, batas percobaan login. Salin menjadi `.env` lalu isi. |
| `.gitignore` | Mengecualikan `node_modules`, `.env`, `uploads`, `logs`, `data`. |

### `src/`

| Lokasi | Isi |
|---|---|
| `app.js` | Menyusun aplikasi Express: CORS, JSON parser, header keamanan, rate limit, endpoint health, pendaftaran semua router `/api/v1/...`, penangan 404 dan error. |
| `config/db.js` | Koneksi PostgreSQL (`pg` Pool) dari `DATABASE_URL`. |

### `src/routes/`

Memetakan URL ke controller dan memasang middleware (login, peran, validasi).

| File | Isi |
|---|---|
| `auth.routes.js` | `POST /login` (dengan pembatas percobaan) dan `POST /logout`. |
| `profile.routes.js` | Lihat dan ubah profil, ganti password. |
| `category.routes.js` | Daftar dan detail kategori (hanya baca). |
| `expense.routes.js` | CRUD pengeluaran, `summary`, `insights`, `export`, `upload`, `scan`, `klasifikasi`, unduh lampiran. |
| `user.routes.js` | CRUD pengguna dan reset password (khusus Owner). |
| `notification.routes.js` | Daftar notifikasi, tandai dibaca, pengaturan pengingat (khusus Admin). |

### `src/controllers/`

Menerima request, memanggil service atau database, lalu mengirim response.

| File | Isi |
|---|---|
| `auth.controller.js` | Login (cek password bcrypt, buat JWT) dan logout (cabut token). |
| `profile.controller.js` | Profil pengguna yang sedang login dan ganti password. |
| `category.controller.js` | Membaca kategori barang. |
| `expense.controller.js` | Logika pengeluaran: simpan nota beserta item, daftar dan filter, ringkasan, insight, pindai nota, klasifikasi, ekspor PDF. |
| `user.controller.js` | Mengelola akun pengguna. |
| `notification.controller.js` | Mengambil notifikasi dan menyimpan pengaturan pengingat. |

### `src/middlewares/`

| File | Isi |
|---|---|
| `authenticate.js` | Memeriksa token JWT dan status akun. |
| `authorize.js` | Membatasi akses berdasarkan peran (`Admin`, `Owner`). |
| `validate.js` | Memvalidasi body request dengan skema Joi. |
| `validateQuery.js` | Memvalidasi query string dengan skema Joi. |
| `upload.js` | Menerima foto nota (multer), membatasi ukuran, dan memeriksa tipe file dari isinya (JPG atau PNG). |
| `loginLimiter.js` | Membatasi percobaan login gagal per IP dan email. |
| `rateLimit.js` | Membatasi jumlah permintaan per IP. |
| `securityHeaders.js` | Menambahkan header keamanan HTTP. |
| `notFound.js` | Response 404 untuk endpoint yang tidak ada. |
| `errorHandler.js` | Penangan error terpusat (JSON rusak, unggahan terlalu besar, error server). |

### `src/validations/`

Skema Joi untuk tiap grup endpoint.

| File | Isi |
|---|---|
| `auth.validation.js` | Skema login. |
| `expense.validation.js` | Skema nota, filter daftar, klasifikasi, insight, ekspor. |
| `user.validation.js` | Skema pengguna, reset password, filter daftar. |
| `profile.validation.js` | Skema ubah profil dan ganti password. |
| `notification.validation.js` | Skema pengaturan pengingat. |

### `src/services/`

Logika yang dipakai ulang oleh controller.

| File | Isi |
|---|---|
| `ai.service.js` | Memanggil layanan Gen AI (FastAPI): pindai nota dan klasifikasi. Menangani timeout dan kegagalan dengan pesan jelas, lalu mencatat hasil ke tabel `ai_logs`. |
| `ds.service.js` | Memanggil layanan prediksi Data Science. Bila belum dikonfigurasi, insight memakai rekomendasi berbasis data. |
| `expense.service.js` | Membersihkan lampiran yang tidak lagi dipakai nota. |
| `expenseFilter.js` | Menyusun filter SQL (pencarian, periode, kategori). |
| `notification.service.js` | Membuat notifikasi dan menyimpan status baca serta pengaturan pengingat. |
| `storage.service.js` | Menyimpan foto nota ke Supabase Storage, atau ke folder `uploads/` bila Supabase tidak diisi. |
| `audit.service.js` | Menulis log login dan logout ke `logs/auth.log`. |

### `src/utils/`

| File | Isi |
|---|---|
| `response.js` | Bentuk response seragam: `success` dan `error`. |
| `id.js` | Pembuat ID berurutan (contoh `USR-001`). |
| `waktu.js` | Fungsi tanggal dengan zona waktu Asia/Makassar (WITA). |
| `pdf.js` | Pembuat berkas PDF untuk ekspor laporan. |
| `tokenBlacklist.js` | Daftar token yang sudah logout. |

### `test/`

| File | Isi |
|---|---|
| `scan-nota.test.js` | Uji bahwa foto yang bukan nota dilaporkan gagal baca, bukan berhasil. |
| `notifikasi.test.js` | Uji CORS untuk `PATCH` dan penyimpanan pengaturan notifikasi. |

Jalankan dengan `node --test backend/test/<nama-file>.test.js`.

### `postman/`

| File | Isi |
|---|---|
| `Lapis-Labu-API-Tes-Minggu-2.postman_collection.json` | Koleksi uji seluruh endpoint. |
| `Lapis-Labu-Tes-Minggu-2.postman_environment.json` | Environment untuk koleksi. |
| `LAPORAN-TES-MINGGU-2.md`, `LAPORAN-TES-INTEGRASI.md` | Laporan hasil uji. |
| `HASIL-UJI-MINGGU-2.csv`, `HASIL-UJI-INTEGRASI.csv` | Hasil uji per request. |
| `fixtures/` | Gambar contoh (valid, palsu, terlalu besar, dokumen) dan skrip pembuatnya. |

### Folder yang dibuat otomatis saat berjalan (tidak masuk Git)

| Folder | Isi |
|---|---|
| `uploads/` | Foto nota bila Supabase Storage tidak dipakai. |
| `logs/` | `auth.log`, catatan login dan logout. |
| `data/` | `notifikasi.json`, status baca dan pengaturan pengingat notifikasi. |

## Tech Stack

| Teknologi | Fungsi |
|---|---|
| Node.js dan Express 5 | Server dan REST API |
| PostgreSQL (`pg`) | Database utama: tabel `user`, `pengeluaran`, `detail_pengeluaran`, `produk`, `kategori_barang`, `ai_logs` |
| Joi | Validasi body dan query request |
| JSON Web Token (`jsonwebtoken`) dan `bcrypt` | Login dan hash password |
| Multer | Menerima unggahan foto nota |
| Supabase Storage | Penyimpanan foto nota di cloud (opsional, cadangannya folder lokal) |
| `cors` | Mengizinkan front-end yang berbeda domain |
| `dotenv` | Konfigurasi lewat `.env` |
| FastAPI (layanan terpisah) | Layanan AI dan prediksi, dipanggil lewat HTTP |
| Nodemon | Auto-reload saat pengembangan |
| Postman, newman, `node:test` | Pengujian API |

## Konfigurasi Environment (`.env`)

Salin `.env.example` menjadi `.env`, lalu isi nilainya. File `.env` berisi data rahasia dan tidak boleh di-commit (sudah masuk `.gitignore`).

```bash
cp .env.example .env
npm install
npm run dev
```

**Wajib diisi**

| Variabel | Fungsi |
|---|---|
| `DATABASE_URL` | Alamat koneksi PostgreSQL, misalnya `postgresql://user:password@host:5432/nama_db`. |
| `JWT_SECRET` | Kunci rahasia untuk menandatangani token login. Pakai teks acak yang panjang dan jangan dibagikan. |

**Server dan keamanan**

| Variabel | Bawaan | Fungsi |
|---|---|---|
| `PORT` | `3000` | Port server. |
| `JWT_EXPIRES_IN` | `1d` | Masa berlaku token login. |
| `CORS_ORIGIN` | kosong | Alamat front-end yang diizinkan memanggil API, dipisah koma bila lebih dari satu (misalnya `https://situs-kami.vercel.app`). Kosong berarti semua asal diizinkan, cocok untuk pengembangan lokal saja. |
| `LOGIN_MAKS_GAGAL` | `5` | Jumlah login gagal per IP dan email sebelum diblokir sementara. |
| `LOGIN_JENDELA_MENIT` | `15` | Lama blokir dan jendela hitung login gagal, dalam menit. |
| `RATE_MAKS` | `1000` | Batas permintaan per IP dalam satu jendela. |
| `RATE_JENDELA_MENIT` | `15` | Lama jendela batas permintaan, dalam menit. |

**Foto nota dan penyimpanan**

| Variabel | Bawaan | Fungsi |
|---|---|---|
| `MAX_UPLOAD_MB` | `10` | Ukuran maksimal foto nota, dalam MB. |
| `UPLOAD_DIR` | `uploads` | Folder penyimpanan foto bila Supabase tidak diisi. |
| `SUPABASE_URL` | kosong | Alamat proyek Supabase. |
| `SUPABASE_SERVICE_ROLE_KEY` | kosong | Kunci layanan Supabase. Jika dua variabel Supabase diisi, foto disimpan di bucket cloud. Jika kosong, foto disimpan di folder `UPLOAD_DIR`. |
| `STORAGE_BUCKET_NAME` | `gambar_nota` | Nama bucket Supabase untuk foto nota. |

**Layanan AI dan Data Science**

| Variabel | Bawaan | Fungsi |
|---|---|---|
| `AI_SERVICE_URL` | `http://localhost:8000` | Alamat layanan Gen AI (OCR dan klasifikasi). |
| `AI_TIMEOUT_MS` | `30000` di contoh (`90000` bila tidak diisi) | Batas waktu menunggu layanan AI, dalam milidetik. Lewat batas ini pengguna diminta mengisi manual. |
| `DS_SERVICE_URL` | kosong | Alamat layanan prediksi Data Science. Kosong berarti insight memakai rekomendasi berbasis data tanpa model prediksi. |
| `DS_TIMEOUT_MS` | `15000` | Batas waktu menunggu layanan prediksi, dalam milidetik. |

Kedua layanan bersifat opsional. Bila tidak aktif, pindai nota tetap menyimpan foto dan pengguna mengisi data manual. Cara menyalakannya ada di [Cara Menjalankan Layanan AI](https://github.com/A26-CS122/lapis-labu-ai-expense-tracker/blob/main/backend/docs/cara-menjalankan-layanan-ai.md).

**Notifikasi**

| Variabel | Bawaan | Fungsi |
|---|---|---|
| `NOTIF_JAM_PENGINGAT` | `20` | Jam (WITA) pengingat catat nota mulai muncul. Isi `0` untuk menguji kapan saja. |

## Bukti Implementasi Tech Stack

| Item | Bukti |
|---|---|
| Back-end dibangun dengan Express, URL sesuai konvensi | `src/app.js`: semua router di bawah `/api/v1/...` |
| Front-end dan back-end terpisah | Back-end berdiri sendiri dan mengatur asal front-end lewat `CORS_ORIGIN` (`src/app.js`) |
| Validasi data dengan skema (Joi) | `src/validations/` dan `src/middlewares/validate.js` |
| Data tersimpan persisten | PostgreSQL lewat `src/config/db.js`, foto nota di Supabase Storage (`src/services/storage.service.js`) |
| Layanan Gen AI diakses lewat back-end | `src/services/ai.service.js`, endpoint `POST /expenses/scan` dan `POST /expenses/klasifikasi` |
| Riwayat hasil Gen AI tersimpan di database | Tabel `ai_logs` diisi oleh `catatLog` di `src/services/ai.service.js` |
| Hasil Data Science tampil pada fitur yang relevan | `src/services/ds.service.js` dan `GET /expenses/insights` |
| Kegagalan layanan AI dan DS ditangani dengan pesan jelas | `AiError` dan `DsError` (timeout, layanan mati, kuota) serta `src/middlewares/errorHandler.js` |
| Kontrak API terdokumentasi | [API Contract](https://github.com/A26-CS122/lapis-labu-ai-expense-tracker/blob/main/backend/docs/api-contract.md) |
| Pengujian | 213 request dan 460 assertion lulus (lihat [laporan tes integrasi](https://github.com/A26-CS122/lapis-labu-ai-expense-tracker/blob/main/backend/postman/LAPORAN-TES-INTEGRASI.md)), ditambah dua uji `node:test` di `test/` |
| Keamanan | Lihat [catatan keamanan](https://github.com/A26-CS122/lapis-labu-ai-expense-tracker/blob/main/backend/docs/catatan-keamanan.md) |

## Dokumentasi Lain

| Dokumen | Penjelasan |
|---|---|
| [API Contract](https://github.com/A26-CS122/lapis-labu-ai-expense-tracker/blob/main/backend/docs/api-contract.md) | Daftar semua endpoint beserta request, response, kode error, dan catatan desain |
| [Integrasi Front-End](https://github.com/A26-CS122/lapis-labu-ai-expense-tracker/blob/main/backend/docs/integrasi-frontend.md) | Panduan untuk front-end: cara memanggil tiap endpoint dan penerjemahan nama field |
| [Cara Menjalankan Layanan AI](https://github.com/A26-CS122/lapis-labu-ai-expense-tracker/blob/main/backend/docs/cara-menjalankan-layanan-ai.md) | Cara menyalakan layanan Gen AI dan prediksi DS, dan arahkan back-end ke keduanya |
| [Catatan Keamanan](https://github.com/A26-CS122/lapis-labu-ai-expense-tracker/blob/main/backend/docs/catatan-keamanan.md) | Kontrol keamanan login yang diterapkan dan batasannya |
| [Catatan Notifikasi](https://github.com/A26-CS122/lapis-labu-ai-expense-tracker/blob/main/backend/docs/catatan-notifikasi.md) | Jenis notifikasi admin, endpoint, dan batasannya |
| [Panduan Uji Notifikasi](https://github.com/A26-CS122/lapis-labu-ai-expense-tracker/blob/main/backend/docs/panduan-uji-notifikasi.md) | Langkah uji manual notifikasi lewat Postman |
| [Laporan Tes Integrasi](https://github.com/A26-CS122/lapis-labu-ai-expense-tracker/blob/main/backend/postman/LAPORAN-TES-INTEGRASI.md) | Hasil uji integrasi seluruh endpoint |
| [Laporan Tes Minggu 2](https://github.com/A26-CS122/lapis-labu-ai-expense-tracker/blob/main/backend/postman/LAPORAN-TES-MINGGU-2.md) | Hasil uji endpoint tugas minggu 2 |
