# lapis-labu-ai-expense-tracker
AI-Based Operational Expense Recording Web Application for Lapis Labu Samarinda

---

# Project Progress Tracker Backend

## Minggu 1 — 3/3 ✅

| # | Item | Bukti |
|---|---|---|
| 1 | Setup Node + Express | `express ^5.3.0`, `src/app.js` |
| 2 | Kontrak API | `docs/api-contract.md` v0.3 (naik dari v0.2: bagian 7 Notifikasi, renumber 8/9) |
| 3 | Konvensi `/api/v1` | 6 router ter-mount: auth, profile, categories, expenses, users, notifications |

## Minggu 2 — 6/6 ✅

| # | Item | Bukti |
|---|---|---|
| 4 | JWT 2 role + bcrypt | `auth.controller.js:27`, bcrypt 10 round |
| 5 | Middleware role | `authorize(...)` di 6 router |
| 6 | Validasi Joi tiap endpoint | `validate`: login, expenses POST/PUT, notification settings, profile PUT×2, users POST/PUT/password; `validateQuery`: expenses, users. Endpoint tanpa body (GET/DELETE) tidak perlu schema. |
| 6b | Validasi file foto | `upload.js` 10 MB, 1 file, magic bytes JPG/PNG |
| 7 | CRUD Pengeluaran | 9 route: list, POST, GET :id, PUT, DELETE, `/upload`, `/scan`, `/summary`, `/lampiran` |
| 8 | CRUD Kategori | DONE (note) — read-only, §9.1: CHECK 4 nilai + UNIQUE + RESTRICT |
| 9 | CRUD User (Owner) | 6 route, `authorize('Owner')` |

## Minggu 3 — 3/7

| # | Item | Status | Bukti |
|---|---|---|---|
| 10 | Rekap + grafik kategori | ✅ | `/summary` (hari/minggu/bulan, grafik 7 hari, kategori teratas) |
| 11 | Search + filter gabungan | ✅ | `tahun/bulan/minggu/hari/kategori_id/search/dari/sampai` |
| 12 | Notifikasi Admin | ✅ | baru — GET `/notifications`, PATCH `/read`, PATCH `/settings`, 3 route, dihitung dari data (no tabel). Note: status di memori, restart = reset |
| 13 | FastAPI Gen AI (OCR/klasifikasi) | ❌ | `grep axios\|fastapi` di `src/` → kosong |
| 14 | FastAPI DS (prediksi) | ❌ | Belum dikerjakan |
| 15 | `ai_logs` | ❌ | Tabel ada, `SELECT COUNT(*)` = 0 |
| 16 | Fallback AI/DS lambat/kuota | ❌ | Belum ada (menunggu 13–14) |

## Minggu 4 — 2/2 ✅

| # | Item | Bukti |
|---|---|---|
| 17 | Uji Postman semua skenario | 409 `pm.test`, folder 00–20; sukses, input salah, tanpa login, lintas role |
| 18 | Rahasia di `.env` | `.gitignore:2`, `.env` tidak ter-track, `.env.example` nilai kosong |

## Main Quest — 2/2 ✅

| # | Item | Status |
|---|---|---|
| 19 | FE/BE decoupled + networking call | ✅ |
| 20 | Express + `/api/v1/resource` | ✅ |

## Side Quest — 1/5 (+1)

| # | Item | Status |
|---|---|---|
| 21 | Gen AI lewat Backend | ❌ |
| 22 | Riwayat Gen AI di DB | ❌ (`ai_logs` 0) |
| 23 | Validasi Joi | ✅ |
| 24 | Kegagalan AI/DS ditangani | ❌ |
| 25 | Kontrak API disepakati | ✅ (v0.3) |
