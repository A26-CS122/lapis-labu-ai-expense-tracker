# Laporan Tes Integrasi — Lapis Labu Back-End

Tanggal: 29–30 Nov 2026 · Jalur: **newman CLI** (`npx --yes newman@6`, tidak masuk `package.json`)
Koleksi: `postman/Lapis-Labu-API-Tes-Minggu-2.postman_collection.json` · Environment: `postman/Lapis-Labu-Tes-Minggu-2.postman_environment.json`

## 1. Ringkasan

| Hal | Hasil |
|---|---|
| Jumlah request | **213** |
| Jumlah assertion | **460** |
| Lulus | **460** |
| Gagal | **0** |
| Durasi | 24,5 detik |
| Data uji bersih | **ya** — `user` 2, `pengeluaran` 6, `produk` 10, `detail_pengeluaran` 10, `ai_logs` 0, `uploads/` 0 file, `ZZ-TEST%` 0 baris |
| Akun uji | `admin@lapislabu.test` / `admin123` (Admin), `owner@lapislabu.test` / `owner123` (Owner) — password tidak diubah |

Perintah:

```
cd backend
node postman/fixtures/make-fixtures.js          # WAJIB: fixture unggah tidak disimpan di repo
npx --yes newman@6 run postman/Lapis-Labu-API-Tes-Minggu-2.postman_collection.json \
  -e postman/Lapis-Labu-Tes-Minggu-2.postman_environment.json \
  --reporters cli --working-dir postman --timeout-request 20000
rm -f postman/fixtures/*.jpg postman/fixtures/*.png uploads/nota-*   # bersihkan sesudahnya
```

Rincian per request: `HASIL-UJI-INTEGRASI.csv` (211 baris, kolom: ID Uji, Fitur, Skenario, Hasil Diharapkan, Hasil Aktual, Status, Penanggung Jawab, Tanggal Uji Ulang).

## 2. Cakupan per fitur

| Folder | Isi | Jml |
|---|---|---|
| 00 | Setup: health, login email Admin/Owner, baseline jumlah user & pengeluaran, kategori | 6 |
| 01 | 404 JSON, body JSON rusak | 2 |
| 02 | Regresi: login salah, profil, kategori, CRUD expenses | 9 |
| 03 | Akses peran: tanpa token, token ngawur, Owner di endpoint Admin, Admin di `/users` | 8 |
| 04 | CRUD pengguna (Owner) | 17 |
| 05 | Profil + ganti password (akun sementara) | 8 |
| 06 | Validasi pengeluaran (nominal, tanggal, lampiran, kategori) | 9 |
| 07 | Unggah foto `/scan` (JPG/PNG/palsu/PDF/besar/dua file/field salah) | 8 |
| 08 | Token akun terhapus (Tugas 4) | 6 |
| 09 | Cleanup + verifikasi jumlah | 4 |
| 10 | Kategori baca-saja | 8 |
| 11 | Token user terhapus di 5 endpoint | 5 |
| 12 | Daftar pengeluaran: `dari`/`sampai`, `search`, ringkasan, filter `/users` | 12 |
| 13 | Unggah `/upload`: `receipt`/`foto`, PNG, palsu, PDF, kosong, >10 MB, dua file, field salah, role, token | 12 |
| 14 | Lampiran nota: simpan, `lampiran_info`, unduh, `?unduh=1`, 404, hapus ikut file | 7 |
| 15 | Status akun: buat `Nonaktif`, login 403/401, aktifkan, token nonaktif 401 | 8 |
| 16 | Email & password: email tidak valid, email ganda, PUT email bentrok, PUT password | 7 |
| 17 | Verifikasi akhir jumlah user & pengeluaran | 2 |
| 18 | Audit hapus lampiran di disk (satu nota, lampiran bersama, PUT ganti/kosongkan/sama, file hilang, traversal) | 18 |
| 19 | Tes tambahan B1–B9 (login huruf besar, body lama, nonaktifkan diri, filter status, ringkasan lintas halaman, rekap, summary selisih, 7 hari lalu, kategori teratas) | 25 |
| 20 | Notifikasi Admin (`GET`, `PATCH /read`, `PATCH /settings`, akses peran, validasi body) | 10 |
| 21 | Integrasi AI (`/expenses/scan` hasil_ai, `/expenses/klasifikasi`, akses peran, validasi) | 5 |

## 3. Uji tambahan di luar koleksi (skrip sekali pakai, sudah dihapus)

**Utilitas waktu (T2)** — semua lulus:

| Uji | Hasil |
|---|---|
| `hariIni(new Date('2026-11-28T16:30:00Z'))` | `2026-11-29` |
| `rentangMinggu('2026-11-24')` | `2026-11-23` … `2026-11-29` |
| `rentangBulan('2026-11-24')` | `2026-11-01` … `2026-11-30` |
| `tujuhHariTerakhir('2026-11-28')` | `2026-11-22` … `2026-11-28`, label `Min` |
| `labelBulan('2026-11-24')` | `November 2026` |

**CORS (T8)** — dua proses server:

| Kondisi | Hasil |
|---|---|
| `CORS_ORIGIN` kosong, `Origin: http://jahat.example` | `Access-Control-Allow-Origin: *` |
| `CORS_ORIGIN=http://localhost:5173,...`, origin terdaftar | `Access-Control-Allow-Origin: http://localhost:5173` |
| `CORS_ORIGIN` terisi, origin lain | tidak ada header ACAO (ditolak browser) |

**Ukuran unggahan:** 9 MB → `200`; 11 MB → `413 Ukuran foto melebihi batas 10 MB`.

**Token & role dari DB:** Owner diturunkan jadi Admin → `403` di `/users` tanpa menunggu token kedaluwarsa; akun dinonaktifkan → `401 Akun Anda nonaktif, silakan hubungi Owner`.

## 3a. Tugas A — audit penghapusan file lampiran

**Perilaku kode sebelum perbaikan:**

| Lokasi | Perilaku |
|---|---|
| `src/controllers/expense.controller.js` → `deleteExpense` | Sudah menghapus file, **setelah `COMMIT`**, tetapi (a) **tidak memeriksa nota lain** yang memakai nama file sama, (b) memakai `fs.unlink` dengan callback kosong, (c) memakai pola nama + `path.join` tanpa memastikan hasil resolve tetap di dalam `UPLOAD_DIR`. |
| `src/controllers/expense.controller.js` → `updateExpense` | **Tidak** membersihkan file lama saat `lampiran` diganti atau dikosongkan — file lama menjadi yatim. |
| `src/validations/expense.validation.js` | `lampiran` hanya diperiksa polanya, tidak kepemilikannya → dua nota boleh menunjuk satu file. |

**Bug terbukti:** `PUT /expenses/:id` meninggalkan file yatim saat `lampiran` diganti/dikosongkan, dan `DELETE` menghapus file milik nota lain yang masih memakainya.

**Perbaikan (minimal):** tambah `hapusLampiranJikaYatim(nama)` di `src/services/expense.service.js` — memeriksa `SELECT 1 FROM pengeluaran WHERE lampiran = $1`, memastikan `path.resolve` tetap di dalam `UPLOAD_DIR`, dan mengabaikan `ENOENT`. Dipanggil **setelah `COMMIT`** di `deleteExpense` dan `updateExpense` (hanya bila lampiran berubah).

**Hasil uji disk** (skrip sementara, memakai `fs.existsSync`, sudah dihapus):

| Skenario | Hasil |
|---|---|
| upload → nota → hapus nota | file **hilang** ✅ |
| dua nota satu lampiran, hapus nota pertama | file **masih ada** ✅ |
| hapus nota kedua | file **hilang** ✅ |
| `PUT` ganti lampiran | file lama hilang, file baru ada ✅ |
| `PUT` kosongkan lampiran | file lama hilang, `lampiran` jadi `null` ✅ |
| `PUT` lampiran sama | file tetap ada ✅ |
| hapus nota yang filenya sudah tidak ada | `200`, bukan `500` ✅ |
| `lampiran` = `../../.env` | `400`, `.env` tidak tersentuh ✅ |

Total 19 cek, **19 lulus**. Di koleksi Postman ditambahkan folder **`18`** (18 request) untuk bagian yang bisa diuji lewat API — bukti disk-nya dari skrip.

**Dicatat, tidak diperbaiki:** file hasil `/upload` yang tidak pernah dipakai di nota tetap menumpuk di `uploads/` (tidak ada endpoint pembersih; di luar cakupan).

---

## 3b. Tugas B — tes B1–B9

Semua dijalankan lewat newman (folder `19`, 25 request).

| # | Skenario | Hasil |
|---|---|---|
| B1 | Login `ADMIN@LapisLabu.test` + password benar | **LULUS** — `200`, `user.email` ternormalisasi `admin@lapislabu.test` |
| B2 | Login body lama `{ id_user, password }` | **LULUS** — `400`, `errors` memuat field `email` |
| B3 | Owner `PUT /users/USR-002` dengan `status: Nonaktif` | **LULUS** — `400 Anda tidak dapat menonaktifkan akun sendiri`; `GET /users/USR-002` → status tetap `Aktif`, role `Owner`, email tidak berubah |
| B4 | Akun `Nonaktif` + filter `?status=Nonaktif` / `?status=Aktif` | **LULUS** — muncul hanya di filter `Nonaktif`; `total_pengguna` sama pada kedua filter |
| B5 | `?limit=1&page=1` vs `?limit=100` | **LULUS** — `ringkasan.total` & `jumlah_transaksi` sama; `jumlah_transaksi` = `pagination.total_data`; `data.length`=1 pada `limit=1`; Σ`total` baris = `ringkasan.total` (2.398.000) |
| B6 | Σ`rekap_kategori[].total` vs Σ`subtotal` item di DB | **LULUS** — keduanya **2.398.000** (query baca-saja: KAT-001 1.398.000 + KAT-002 1.000.000) |
| B7 | Summary metode selisih, nota 123.000 hari ini WITA | **LULUS** — `hari_ini`, `minggu_ini`, `bulan_ini`, dan grafik hari terakhir naik **persis 123.000**; setelah dihapus kembali ke angka semula |
| B8 | Nota bertanggal 7 hari lalu | **LULUS** — `hari_ini` dan `minggu_ini` tidak berubah, grafik hari terakhir tidak berubah, `bulan_ini` sesuai cakupan tanggal (masih November → ikut) |
| B9 | Nota 900.000.000 pada KAT-004 bulan ini | **LULUS** — `kategori_teratas` = `KAT-004`; setelah nota dihapus kembali bukan `KAT-004` |

**Hasil newman keseluruhan:** 213 request, 460 assertion, **0 gagal**, 24,5 detik. Termasuk folder **`22`** (4 request) untuk `GET /expenses/insights` + jalur prediksi DS, dan lanjutan folder **`20`** (10 request: `20.11`–`20.20`) untuk item `receipt` dan `summary`.

---

## 3c. Tugas C — verifikasi nama field FE

Sumber: `deploy/frontend/src` (paket Khai, salinan `feature/frontend`). Path folder frontend Zahra **tidak diberikan** di prompt (masih `[ISI: ...]`), jadi verifikasi memakai salinan ini — **bukan** checkout milik Zahra. Bila kode Zahra berbeda, kolom `file:baris` perlu dicek ulang.

| Nama FE | Status | Bukti |
|---|---|---|
| `items` | TERVERIFIKASI | `pages/ReportsPage.jsx:131,135`; `pages/UsersPage.jsx:78,85` |
| `total` | TERVERIFIKASI | `pages/ReportsPage.jsx:123,182`; `pages/UsersPage.jsx:127` |
| `totalPages` | TERVERIFIKASI | `pages/ReportsPage.jsx:181` |
| `pageSize` | TERVERIFIKASI | `pages/ReportsPage.jsx:183` |
| `totalAmount` | TERVERIFIKASI | `pages/ReportsPage.jsx:122,202` |
| `byCategory` | TERVERIFIKASI | `pages/ReportsPage.jsx:189,193` |
| `createdBy` | TERVERIFIKASI | `pages/ExpenseDetailPage.jsx:68`; `pages/ReportsPage.jsx:151` |
| `receipt` (`{name,size}`) | TERVERIFIKASI | `components/expense/ExpenseForm.jsx:49`; `pages/ExpenseDetailPage.jsx:73,77,78` |
| `monthLabel`/`monthTotal`/`todayTotal`/`weekTotal` | TERVERIFIKASI | `pages/DashboardPage.jsx:54,57,64,68` |
| `last7` | TERVERIFIKASI | `pages/DashboardPage.jsx:11,77` |
| `topCategory` | TERVERIFIKASI | `pages/DashboardPage.jsx:43,44` |
| `recent` | TERVERIFIKASI | `pages/DashboardPage.jsx:98,102` |
| `name`/`email`/`role`/`status` (pengguna) | TERVERIFIKASI | `pages/UsersPage.jsx:90,95,96,113,116`; `mocks/db.js:168` |
| `totalTransactions` | **TIDAK DITEMUKAN** | tidak ada di kode |
| `itemCount` | **TIDAK DITEMUKAN** | tidak ada di kode |
| `categories` | **BEDA NAMA** → `category` (tunggal) | `pages/ReportsPage.jsx:139` |
| `receiptInfo` | **BEDA NAMA** → `receipt` objek `{name,size}` | `pages/ExpenseDetailPage.jsx:77` |
| `createdById` | **TIDAK DITEMUKAN** | tidak ada di kode |
| `categoryId` | **BEDA NAMA** → `category` (nama) | `pages/ReportsPage.jsx:139` |
| `source` (di detail) | TERVERIFIKASI di FE, **tidak ada di BE** | `pages/ExpenseDetailPage.jsx:68` |

**Perubahan dokumen:** `docs/integrasi-frontend.md` naik ke v0.3 — setiap tabel dapat kolom "Di kode FE" berisi `file:baris`; 6 nama tebakan dihapus dari tabel utama dan dipindah ke bagian 8; pemetaan lampiran diperbaiki menjadi `receipt = { name: lampiran_info.nama, size: lampiran_info.ukuran_byte }`; ditambah bagian 9 (celah yang masih harus ditutup di FE) dan bagian 10 (pertanyaan untuk Zahra).

**Temuan tambahan (tidak diubah, folder FE bukan milik Back-End):** `services/expenseService.js` dan `services/userService.js` bagian `real` masih mengembalikan respons BE mentah — penerjemahan ke bentuk FE belum ada, sehingga halaman akan `undefined` bila `VITE_USE_MOCK=false`. Selain itu `ExpenseForm` tidak mengumpulkan `items`, padahal BE mewajibkan minimal 1 item.

---

## 3d. Tugas D — endpoint Notifikasi Admin (fitur baru)

**Konteks:** checklist Minggu 3 meminta "endpoint Notifikasi pengingat pencatatan harian untuk Admin". FE sudah punya `notificationService.js` + `NotificationsPage.jsx` yang memanggil 3 endpoint yang belum ada di BE.

**Keputusan:** varian A — notifikasi **dihitung saat request** dari tabel `pengeluaran`, tanpa tabel baru dan tanpa job terjadwal. Alasan: skema DB tidak diubah, tidak ada library baru (scheduler), dan bisa dikerjakan tanpa campur tangan tim Database.

**File baru:**
- `src/services/notification.service.js` — `daftarNotifikasi()`, `tandaiDibaca()`, `setPengingat()`
- `src/controllers/notification.controller.js`
- `src/routes/notification.routes.js`
- `src/validations/notification.validation.js`
- `src/app.js` — 1 baris mount `/api/v1/notifications`

**Aturan yang diterapkan:**

| `type` | Muncul bila | `id` |
|---|---|---|
| `reminder` | pengingat aktif **dan** jam WITA ≥ 20.00 **dan** belum ada nota hari ini | `NTF-PENGINGAT-YYYY-MM-DD` |
| `receipt` | ada nota hari ini dengan `lampiran` kosong | `NTF-STRUK-YYYY-MM-DD` |
| `summary` | ada nota bertanggal kemarin | `NTF-REKAP-YYYY-MM-DD` |

Akses `Admin` saja (`Owner` → `403`). Bentuk balikan `{ items, reminderEnabled }`, field item `id, type, title, message, timeLabel, read` — sesuai yang dibaca FE.

**Bukti uji (dijalankan, server lokal + DB asli):**

| Cek | Hasil |
|---|---|
| `GET /notifications` Admin | `200`, tidak ada field `password` di respons |
| `GET /notifications` Owner | `403` "Anda tidak memiliki akses ke fitur ini" |
| tanpa token / token ngawur | `401` |
| `PATCH /notifications/read` lalu `GET` | semua item `read: true` |
| `PATCH /notifications/settings {false}` lalu `GET` | `reminderEnabled: false`, item `reminder` hilang |
| `PATCH /notifications/settings {}` | `400`, `errors[0].field = "reminderEnabled"` |
| `PATCH /notifications/settings {"reminderEnabled":"ya"}` | `400`, "reminderEnabled harus berupa boolean" |
| Nota bertanggal kemarin ditambahkan | muncul `summary`: "Kemarin tercatat 1 nota dengan total Rp50.000." |
| Nota hari ini tanpa lampiran | muncul `receipt`: "Masih ada 1 pengeluaran hari ini tanpa foto nota." |
| Kedua nota dihapus | item kembali seperti semula; sisa `ZZ-TEST` = 0 |

**Batasan (disepakati, dicatat di kontrak §7):** status `read` dan `reminderEnabled` disimpan di memori proses — server restart mengembalikan semuanya. Belum ada push notification sungguhan maupun penjadwal harian; notifikasi hanya terlihat saat halaman dibuka.

---

## 3e. Tugas E — integrasi Gen AI (FastAPI) + `ai_logs`

**Sumber kontrak:** zip `lapis-labu-ai-expense-tracker-feature-genai` (tim Gen AI), `main.py`:

| Endpoint FastAPI | Dipakai BE |
|---|---|
| `POST /api/scan-nota` (multipart `file`) | `POST /expenses/scan` |
| `POST /api/klasifikasi` (`{teks_barang}`) | `POST /expenses/klasifikasi` |

**File baru:** `src/services/ai.service.js` — `scanNota()`, `klasifikasi()`, `catatLog()`, kelas `AiError`.
**Diubah:** `src/controllers/expense.controller.js` (`scanExpense`, `klasifikasiExpense`), `src/routes/expense.routes.js` (+1 route), `src/validations/expense.validation.js` (`klasifikasiSchema`), `.env.example` (`AI_SERVICE_URL`, `AI_TIMEOUT_MS`).

**Keputusan desain:**
- HTTP client memakai **`fetch` bawaan Node 24** — tidak menambah library (aturan "jangan tambah dependency" tetap dipatuhi).
- Timeout 30 s (`AbortSignal.timeout`); 429/503 dari FastAPI dicatat sebagai `timeout`, error lain `failed`.
- AI gagal **tidak** menggagalkan pindai: foto tetap tersimpan, respons `200`, `hasil_ai.status = failed|timeout`, Admin lanjut isi manual (alur <90 detik tidak putus).
- Setiap `/scan` menulis satu baris `ai_logs` (`AIL-###`, `id_user`, `lampiran`, `hasil` JSON, `status`, `pesan_error`, `durasi_ms`). Gagal menulis log tidak membatalkan respons.
- Batas ukuran BE 10 MB vs FastAPI 5 MB: foto 5–10 MB tetap tersimpan, AI mengembalikan `failed` dengan pesan batas 5 MB.

**Bukti uji — dijalankan, bukan dibaca:**

| Cek | Hasil |
|---|---|
| Stub FastAPI (server Node sementara di port 8000, dihapus setelah uji) | `POST /expenses/scan` → `200 "Nota berhasil dibaca"`, `hasil_ai.status=success`, `nama_toko="TOKO STUB"`, 2 item, `kategori_rekomendasi="Bahan Baku"` |
| `ai_logs` setelah pindai sukses | `AIL-001 | USR-001 | nota-...jpg | success | durasi_ms=294` |
| `POST /expenses/klasifikasi` `"Plastik kemasan 500gr"` | `200`, `kategori_prediksi="Kemasan"` |
| `POST /expenses/klasifikasi` `"   "` | `400`, `errors[0].field="teks_barang"` |
| Stub dimatikan → `POST /expenses/scan` | `200 "Foto tersimpan, nota gagal dibaca otomatis"`, `hasil_ai.status=failed`, `ai_logs AIL-002 status=failed` |
| Stub dimatikan → `POST /expenses/klasifikasi` | `502 "Layanan AI tidak dapat dihubungi, silakan isi manual"` |
| Cleanup | `ai_logs` kembali 0 baris, `uploads/` 0 file, `pengeluaran` 6, `user` 2, sisa `ZZ-TEST` 0 |

**TIDAK DIUJI (jujur):** panggilan ke **Gemini asli**. Mesin ini Python 3.14.9 tanpa `scikit-learn`; `requirements.txt` Gen AI mem-pin `scikit-learn==1.6.1` yang belum punya wheel untuk 3.14, dan `GEMINI_API_KEY` tidak tersedia. Yang teruji adalah kontrak HTTP, pemetaan respons, pencatatan `ai_logs`, dan jalur gagal. Uji ke model asli harus dijalankan di mesin dengan Python 3.12 + API key.

---

## 4. Temuan / bug

Tidak ada bug baru. Tiga temuan Minggu 2 sebelumnya sudah diperbaiki dan diverifikasi ulang:

| # | Temuan lama | Status |
|---|---|---|
| 1 | `min(0)` membuat nominal 0 diterima | diperbaiki (`min(1)`), uji `06.9` lulus |
| 2 | `authenticate` tidak menolak akun terhapus | diperbaiki, uji `08.6`/`11.1`–`11.5` lulus |
| 3 | File `/scan` jadi yatim setelah nota dihapus | diperbaiki, uji `14.6`/`14.7` lulus; **bukti disk nyata** di folder `18` |

**Bug baru yang ditemukan & diperbaiki (Tugas A):**

| # | Bug | File | Dampak |
|---|---|---|---|
| 4 | `PUT /expenses/:id` tidak menghapus file lama saat `lampiran` diganti/dikosongkan | `src/controllers/expense.controller.js` (`updateExpense`) | file yatim menumpuk di `uploads/` |
| 5 | `DELETE /expenses/:id` menghapus file walau nota lain masih memakainya | `src/controllers/expense.controller.js` (`deleteExpense`) | nota lain kehilangan lampiran (endpoint `/lampiran` → 404) |

Perbaikan: helper `hapusLampiranJikaYatim` di `src/services/expense.service.js`, dipanggil setelah `COMMIT` di kedua fungsi.

Catatan (bukan bug, sudah sesuai spesifikasi):
- `source` dan `supplierType` dari frontend dibuang diam-diam karena belum ada kolomnya.
- File hasil `/upload` yang tidak dipakai di pengeluaran tetap menumpuk di `uploads/` (tidak ada endpoint pembersih; di luar cakupan).

## 5. File yang dibuat / diubah

| File | Keterangan |
|---|---|
| `backend/src/utils/waktu.js` | **baru** — utilitas tanggal WITA (hariIni, tambahHari, rentangMinggu, rentangBulan, labelBulan, labelHari, tujuhHariTerakhir) |
| `backend/src/validations/auth.validation.js` | login pakai `email` |
| `backend/src/controllers/auth.controller.js` | login by email, cek `status` setelah password benar |
| `backend/src/middlewares/authenticate.js` | role+status dibaca dari DB, akun nonaktif → 401 |
| `backend/src/validations/user.validation.js` | `email`, `status`, `listUserQuerySchema`, `password` opsional di PUT |
| `backend/src/controllers/user.controller.js` | `PUBLIC_FIELDS` + email/status, filter `q`/`role`/`status`, `total_pengguna`, 409 email ganda, aturan nonaktifkan diri sendiri |
| `backend/src/controllers/profile.controller.js` | response memuat `email`, `status` |
| `backend/src/routes/user.routes.js` | `validateQuery` pada `GET /users` |
| `backend/src/validations/expense.validation.js` | `dari`/`sampai`, `search` diperluas, WITA |
| `backend/src/controllers/expense.controller.js` | `dari`/`sampai`, `ringkasan`, `rekap_kategori`, `ringkasanExpense`, `uploadExpense`, `unduhLampiran`, `simpanFoto` |
| `backend/src/routes/expense.routes.js` | rute `/summary`, `/upload`, `/:id/lampiran` sebelum `/:id` |
| `backend/src/services/expense.service.js` | `dibuat_oleh` objek, `lampiran_info`, `dirUpload`, `POLA_LAMPIRAN`, `hapusLampiranJikaYatim` (cek nota lain + path di dalam `UPLOAD_DIR`) |
| `backend/src/middlewares/upload.js` | field `receipt`+`foto`, batas 10 MB |
| `backend/src/middlewares/errorHandler.js` | batas 10 MB |
| `backend/src/controllers/category.controller.js` | `GET /categories/:id` → `nama` |
| `backend/src/app.js` | CORS dari `CORS_ORIGIN` |
| `backend/.env.example` | `MAX_UPLOAD_MB=10`, `CORS_ORIGIN=` |
| `backend/docs/api-contract.md` | diperbarui ke v0.2 |
| `backend/docs/integrasi-frontend.md` | **baru** — pemetaan FE ↔ BE untuk Zahra, v0.3 dengan kolom `file:baris` hasil verifikasi kode FE |
| `backend/postman/Lapis-Labu-API-Tes-Minggu-2.postman_collection.json` | folder `12`–`21` (109 request baru) |
| `backend/postman/Lapis-Labu-Tes-Minggu-2.postman_environment.json` | variabel baru (`nonaktifUserId`, `ubahUserId`, `lampiranExpenseId`, `tokoUji`) |
| `backend/postman/HASIL-UJI-INTEGRASI.csv` | **baru** — 211 baris hasil uji |
| `backend/postman/LAPORAN-TES-INTEGRASI.md` | **baru** — laporan ini |

Tidak ada commit. Tidak ada dependency baru.

## 6. Yang perlu dilakukan manual

1. **`.env` milik Anda** (tidak disentuh): pastikan `MAX_UPLOAD_MB=10` dan tambahkan `CORS_ORIGIN=` (kosong untuk pengembangan). Kalau ingin membatasi, isi mis. `http://localhost:5173`.
2. **Password akun uji tidak diubah** — `USR-001`/`USR-002` masih `admin123`/`owner123`. Semua uji mutasi memakai akun sementara yang sudah dihapus.
3. **Query pgAdmin** (opsional, verifikasi hash):
   ```sql
   SELECT id, nama, email, status, role, LEFT(password, 7) AS awalan, LENGTH(password) AS panjang
   FROM "user" ORDER BY id;
   ```
   Harapan: 2 baris, `awalan` = `$2b$10$`, `panjang` = 60.
4. **Verifikasi tidak ada sisa data uji:**
   ```sql
   SELECT 'user' AS tabel, COUNT(*) FROM "user" WHERE nama ILIKE 'ZZ-TEST%' OR email ILIKE 'zz-test%'
   UNION ALL SELECT 'pengeluaran', COUNT(*) FROM pengeluaran WHERE nama_toko ILIKE 'ZZ-TEST%' OR catatan ILIKE 'ZZ-TEST%'
   UNION ALL SELECT 'produk', COUNT(*) FROM produk WHERE nama_barang ILIKE 'ZZ-TEST%'
   UNION ALL SELECT 'ai_logs', COUNT(*) FROM ai_logs;
   ```
   Harapan: semua `0`.

   Hasil nyata saat audit: `user` 2, `pengeluaran` 6, `produk` 10, `detail_pengeluaran` 10, `ai_logs` 0, sisa `ZZ-TEST` 0 pada ketiga tabel, `uploads/` 0 file.
5. **Pesan commit yang disarankan** (jangan dieksekusi):
   ```
   feat(backend): sesuaikan API dengan skema baru dan frontend

   - login pakai email, status akun, role dari database
   - /users: email+status, filter q/role/status, total_pengguna
   - GET /expenses: dari/sampai, ringkasan, rekap_kategori
   - GET /expenses/summary, /upload, /:id/lampiran
   - dibuat_oleh objek, lampiran_info, batas foto 10 MB
   - CORS via CORS_ORIGIN, utilitas waktu WITA
   - docs: api-contract v0.2 + integrasi-frontend
   - postman: koleksi + laporan tes integrasi (213 request, 460 assertion lulus)
   - fix: lampiran yatim saat PUT ganti/kosongkan, lampiran dipakai nota lain tidak dihapus
   - feat: endpoint notifikasi Admin (GET /notifications, PATCH /read, PATCH /settings)
   - feat: integrasi FastAPI Gen AI (scan OCR + klasifikasi) dan riwayat ai_logs
   ```

## 7. Risiko, keterbatasan, dan pertanyaan terbuka

**Risiko / keterbatasan**
- `hapusLampiranJikaYatim` menambah 1 query `SELECT` per `DELETE`/`PUT` yang punya lampiran. Bila dua request menghapus nota terakhir secara bersamaan, keduanya bisa melihat "masih dipakai" dan file tidak terhapus — hasilnya file yatim, bukan data rusak (aman, hanya menumpuk).
- Pemeriksaan "dipakai nota lain" memakai nama file, bukan pemilik. Dua nota yang menunjuk satu file diperlakukan benar, tetapi file yang namanya kebetulan sama di dua nota berbeda juga ikut dipertahankan (konservatif, aman).
- Verifikasi Tugas C memakai salinan frontend dari paket Khai, **bukan** checkout Zahra. Path folder frontend Zahra belum diisi di prompt.
- `ai_logs` masih kosong; kolom `id_user` NOT NULL + FK RESTRICT sudah diperhitungkan pada pesan 409 hapus pengguna.
- Status notifikasi (`read`, `reminderEnabled`) disimpan di memori proses: hilang saat server restart, dan tidak dibagi antar instance kalau nanti dijalankan lebih dari satu proses.
- ID `ai_logs` dihitung dalam satu statement `INSERT..SELECT`; dua pindai yang benar-benar bersamaan bisa menabrak PRIMARY KEY. Naikkan ke advisory lock kalau volume naik (sudah ditandai `ponytail:` di kode).
- Integrasi AI bergantung pada FastAPI yang harus jalan terpisah (`AI_SERVICE_URL`). Kalau mati, pindai tetap jalan tapi tanpa OCR.

**Pertanyaan terbuka**
1. Folder frontend Zahra di komputer ini di mana? Verifikasi `file:baris` perlu diulang di checkout aslinya.
2. Apakah `items` akan dikumpulkan di `ExpenseForm`, atau Back-End membuat 1 item otomatis dari `amount` + `category`?
3. Apakah file hasil `/upload` yang tidak pernah dipakai perlu endpoint pembersih (mis. job berkala)?
