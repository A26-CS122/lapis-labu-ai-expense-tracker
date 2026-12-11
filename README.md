# lapis-labu-ai-expense-tracker
AI-Based Operational Expense Recording Web Application for Lapis Labu Samarinda

> **Data demo lokal:** `deploy/sql/001_...schema.sql` + `003_seed_pengeluaran.sql` sudah diterapkan
> (653 nota Agu–Nov 2026, 55 produk, 653 foto nota) dengan akun `admin@lapislabu.test` /
> `admin123` (Admin) dan `owner@lapislabu.test` / `owner123` (Owner). Skema di-drop dulu, jadi
> menjalankan ulang SQL itu akan mengulang dari kosong.

---

# Project Progress Tracker Backend

## Minggu 1 — 3/3 ✅

| # | Item | Bukti |
|---|---|---|
| 1 | Setup Node + Express | `express ^5.3.0`, `src/app.js` |
| 2 | Kontrak API | `docs/api-contract.md` **v0.5** (v0.3: notifikasi; v0.4: Gen AI + `ai_logs`; v0.5: insight + integrasi prediksi DS) |
| 3 | Konvensi `/api/v1` | 6 router ter-mount: auth, profile, categories, expenses, users, notifications — 29 route total |

## Minggu 2 — 6/6 ✅

| # | Item | Bukti |
|---|---|---|
| 4 | JWT 2 role + bcrypt | `auth.controller.js:27`, bcrypt 10 round |
| 5 | Middleware role | `authorize(...)` di 6 router |
| 6 | Validasi Joi tiap endpoint | `validate`: login, expenses POST/PUT, `/klasifikasi`, notification settings, profile PUT×2, users POST/PUT/password; `validateQuery`: expenses, users, `/expenses/insights` (`bulan=YYYY-MM`) |
| 6b | Validasi file foto | `upload.js` 10 MB, 1 file, magic bytes JPG/PNG |
| 7 | CRUD Pengeluaran | **11 route**: list, POST, GET :id, PUT, DELETE, `/upload`, `/scan`, `/klasifikasi`, `/summary`, `/insights`, `/lampiran` |
| 8 | CRUD Kategori | DONE (note) — read-only, §9.1: CHECK 4 nilai + UNIQUE + RESTRICT |
| 9 | CRUD User (Owner) | 6 route, `authorize('Owner')` |

## Minggu 3 — 6/7 (item 14 siap di sisi BE)

| # | Item | Status | Bukti |
|---|---|---|---|
| 10 | Rekap + grafik kategori | ✅ | `/expenses/summary`: hari/minggu/bulan, grafik 7 hari, kategori teratas |
| 11 | Search + filter gabungan | ✅ | `search`, `dari`, `sampai`, `tahun`, `bulan`, `minggu`, `hari`, `kategori_id` (semua di-AND) |
| 12 | Notifikasi Admin | ✅ | `GET /notifications`, `PATCH /read`, `PATCH /settings`; dihitung dari data, tanpa tabel. Note: status di memori, restart = reset |
| 13 | FastAPI Gen AI (OCR/klasifikasi) | ✅ | `ai-service/` (salinan branch `feature/genai`) dijalankan lokal; `src/services/ai.service.js` memanggilnya lewat `AI_SERVICE_URL`. `/expenses/klasifikasi` teruji nyata (LinearSVC: "Gula pasir 5 kg" → Bahan Baku); `/expenses/scan` teruji nyata dengan kunci valid (OCR Gemini terbaca, `hasil_ai.status: "success"`, `ai_logs` mencatat). Panduan: `docs/cara-menjalankan-layanan-ai.md` |
| 14 | FastAPI DS (prediksi) | ✅ | `ds-service/` membungkus model `LinearRegression` dari notebook ML menjadi `POST /api/prediksi`; dipakai `GET /expenses/insights` lewat `DS_SERVICE_URL`. Uji nyata: `prediksi.status: "success"`, total Rp31,8 jt untuk Nov 2026 |
| 15 | `ai_logs` | ✅ | `catatLog()` menulis `AIL-###`, `id_user`, `lampiran`, `hasil` JSON, `status`, `durasi_ms`. Terbukti terisi saat uji (AIL-001 success, AIL-002 failed), lalu baris uji dihapus → tabel sekarang 0 |
| 16 | Fallback AI lambat/kuota | ✅ | Gen AI: timeout 30 s (`AbortSignal`), 429/503 → `status='timeout'`, foto tetap tersimpan, respons `200` + `hasil_ai.status`; `/klasifikasi` → `502/503`. DS: `prediksi.status` = `success`/`failed`/`timeout`/`tidak_dikonfigurasi`/`tidak_ada_data`, endpoint tetap `200`, rekomendasi tetap dihitung dari data sendiri |

## Minggu 4 — 2/2 ✅

| # | Item | Bukti |
|---|---|---|
| 17 | Uji Postman semua skenario | **460 `pm.test`**, folder 00–22, 213 request, 0 gagal (sukses, input salah, tanpa login, lintas role) |
| 18 | Rahasia di `.env` | `.gitignore:2`, `.env` tidak ter-track, `.env.example` nilai kosong (`AI_SERVICE_URL`, `AI_TIMEOUT_MS`, `DS_SERVICE_URL`, `DS_TIMEOUT_MS` tanpa rahasia) |

## Main Quest — 2/2 ✅

| # | Item | Status |
|---|---|---|
| 19 | FE/BE decoupled + networking call | ✅ |
| 20 | Express + `/api/v1/resource` | ✅ |

## Side Quest — 5/5 ✅

| # | Item | Status |
|---|---|---|
| 21 | Gen AI lewat Backend | ✅ FE → BE → FastAPI, FE tidak memanggil AI langsung |
| 22 | Riwayat Gen AI di DB | ✅ `ai_logs` ditulis tiap `/scan` |
| 23 | Validasi Joi | ✅ |
| 24 | Kegagalan AI/DS ditangani | ✅ Gen AI (502/503 + `hasil_ai.status`, alur manual tetap jalan); DS (`failed`/`timeout`/`tidak_dikonfigurasi`, endpoint tetap `200`). Keduanya teruji mati dan hidup |
| 25 | Kontrak API disepakati | ✅ v0.5 |

