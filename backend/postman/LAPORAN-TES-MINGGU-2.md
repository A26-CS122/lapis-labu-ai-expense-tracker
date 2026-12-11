# Laporan Tes Back-End "Lapis Labu" — Minggu 2

Tanggal jalan: 25 Nov 2026 · Lingkup: Tugas 0–4 + regresi endpoint lama · Kode aplikasi tidak diubah.

## 1. Ringkasan

- **Jalur**: newman (`npx --yes newman@6`, tidak diinstal ke project). Postman desktop tidak bisa dikendalikan — tidak ada port CDP, collection hanya tersimpan di IndexedDB (`%APPDATA%/Postman/Partitions/.../IndexedDB`) dan tidak ada export di disk. Collection dibuat sebagai file JSON lalu dijalankan newman.
- **Jumlah**: 77 request, 157 assertion, 79 eksekusi (2 `pm.sendRequest` cleanup ikut terhitung).
- **Hasil**: 156 LULUS, 1 GAGAL (= TEMUAN bug #2, request 06.9 sengaja ditulis mengharapkan 400).
- **Data uji**: bersih. `jumlah_user` 2 (sama dengan awal), total pengeluaran 6 (sama dengan awal), `search=ZZ-TEST` → 0 baris, `backend/uploads/` kosong, fixture dihapus.
- Server dijalankan `node server.js` di port 3000 (masih hidup saat laporan ini ditulis).

## 2. Tabel hasil

| ID | Fitur | Skenario | Hasil diharapkan | Hasil aktual | Status |
|---|---|---|---|---|---|
| 00.1 | Health | GET /health | 200 `status:success` | 200 success | LULUS |
| 00.2 | Health | GET /health/db | 200 + jumlah_user angka | 200, jumlah_user=2 | LULUS |
| 00.3 | Auth | Login Admin USR-001 | 200 + token, role Admin, tanpa `password` | sesuai | LULUS |
| 00.4 | Auth | Login Owner USR-002 | 200 + token, role Owner | sesuai | LULUS |
| 00.5 | Setup | Catat jumlah pengeluaran awal | 200 | 200, total 6 | LULUS |
| 00.6 | Setup | Ambil kategori pertama | 200, array tidak kosong | 200, KAT-001 | LULUS |
| 01.1 | Tugas 0 | GET /tidak-ada | 404 JSON "Endpoint tidak ditemukan" | 404, JSON, message sesuai | LULUS |
| 01.2 | Tugas 0 | Login body JSON rusak | 400 "Format JSON tidak valid" | 400, message sesuai | LULUS |
| 02.1 | Regresi | Login password salah | 401 "ID user atau password salah" | sesuai | LULUS |
| 02.2 | Regresi | GET /profile Admin | 200, id USR-001, tanpa `password` | sesuai | LULUS |
| 02.3 | Regresi | GET /categories | 200 array | sesuai | LULUS |
| 02.4 | Regresi | GET /expenses | 200 + pagination lengkap | sesuai | LULUS |
| 02.5 | Regresi | POST /expenses Admin | 201, id `LLP-###`, total 30000 | 201, LLP-007, total 30000 | LULUS |
| 02.6 | Regresi | GET /expenses/:id | 200, 1 item, kategori terisi | sesuai | LULUS |
| 02.7 | Regresi | PUT /expenses/:id | 200, total 20000, nama_toko berubah | sesuai | LULUS |
| 02.8 | Regresi | DELETE /expenses/:id | 200 success | sesuai | LULUS |
| 02.9 | Regresi | GET /expenses/:id setelah hapus | 404 | 404 | LULUS |
| 03.1 | Peran | GET /expenses tanpa token | 401 "Token tidak ditemukan…" | sesuai | LULUS |
| 03.2 | Peran | GET /expenses token ngawur | 401 "Token tidak valid…" | sesuai | LULUS |
| 03.3 | Peran | POST /expenses Owner | 403 | 403 | LULUS |
| 03.4 | Peran | PUT /expenses/:id Owner | 403 | 403 | LULUS |
| 03.5 | Peran | DELETE /expenses/:id Owner | 403 | 403 | LULUS |
| 03.6 | Peran | POST /expenses/scan Owner | 403 | 403 (ditolak sebelum multer) | LULUS |
| 03.7 | Peran | GET /users Admin | 403 | 403 | LULUS |
| 03.8 | Peran | POST /users Admin | 403 | 403 | LULUS |
| 04.1 | Tugas 1 | GET /users Owner | 200 array, tanpa `password` | sesuai | LULUS |
| 04.2 | Tugas 1 | GET /users/USR-001 | 200, field hanya id,nama,role | sesuai | LULUS |
| 04.3 | Tugas 1 | POST /users valid | 201, id dari response (USR-003) | sesuai, tanpa `password` | LULUS |
| 04.4 | Tugas 1 | POST /users nama kosong | 400 + errors field `nama` | sesuai | LULUS |
| 04.5 | Tugas 1 | POST /users role `Manager` | 400 + errors field `role` | sesuai | LULUS |
| 04.6 | Tugas 1 | POST /users password 5 karakter | 400 + errors field `password` | sesuai | LULUS |
| 04.7 | Tugas 1 | PUT /users/:id ubah nama+role | 200, nama & role berubah | sesuai | LULUS |
| 04.8 | Tugas 1 | PUT /users/USR-999 | 404 "Pengguna tidak ditemukan" | sesuai | LULUS |
| 04.9 | Tugas 1 | Owner ubah role sendiri | 400 | 400, message sesuai | LULUS |
| 04.10 | Tugas 1 | PUT /users/:id/password reset | 200 | 200 | LULUS |
| 04.11 | Tugas 1 | Login password baru | 200 | 200 | LULUS |
| 04.12 | Tugas 1 | Login password lama | 401 | 401 | LULUS |
| 04.13 | Tugas 1 | Owner hapus diri sendiri | 400 | 400 | LULUS |
| 04.14 | Tugas 1 | Hapus USR-001 (punya riwayat) | 409 | 409, message "…riwayat pengeluaran" | LULUS |
| 04.15 | Tugas 1 | POST /users user baru | 201 | 201 (USR-004) | LULUS |
| 04.16 | Tugas 1 | DELETE user baru | 200 | 200 | LULUS |
| 04.17 | Tugas 1 | GET user terhapus | 404 | 404 | LULUS |
| 05.1 | Tugas 2 | GET /profile user sementara | 200, tanpa `password` | sesuai | LULUS |
| 05.2 | Tugas 2 | PUT /profile kirim `role` | 200, nama berubah, role TIDAK berubah (Owner) | sesuai — `role` dibuang stripUnknown | LULUS |
| 05.3 | Tugas 2 | PUT /profile/password lama salah | 400 "Password lama salah" | sesuai | LULUS |
| 05.4 | Tugas 2 | password_baru < 8 | 400 + errors `password_baru` | sesuai | LULUS |
| 05.5 | Tugas 2 | password_baru = lama | 400 + errors `password_baru` | sesuai | LULUS |
| 05.6 | Tugas 2 | ganti password berhasil | 200 | 200 | LULUS |
| 05.7 | Tugas 2 | login ulang password baru | 200 | 200 | LULUS |
| 05.8 | Tugas 2 | login ulang password lama | 401 | 401 | LULUS |
| 06.1 | Validasi | harga_satuan tidak dikirim | 400 + errors `items.0.harga_satuan` | sesuai | LULUS |
| 06.2 | Validasi | harga_satuan negatif | 400 | 400 | LULUS |
| 06.3 | Validasi | harga_satuan huruf | 400 | 400 | LULUS |
| 06.4 | Validasi | jumlah = 0 | 400 + errors `items.0.jumlah` | sesuai | LULUS |
| 06.5 | Validasi | tanggal kosong | 400 + errors `tanggal` | sesuai | LULUS |
| 06.6 | Validasi | tanggal masa depan (2030-01-01) | 400 "Tanggal tidak boleh di masa depan" | sesuai | LULUS |
| 06.7 | Validasi | lampiran `../../.env` | 400 + errors `lampiran` | sesuai | LULUS |
| 06.8 | Validasi | kategori KAT-999 | 400 "Kategori tidak valid" | sesuai (FK 23503) | LULUS |
| 06.9 | Validasi | **harga_satuan = 0** | 400 (harus ditolak) | **201, tersimpan total 0** | **GAGAL → TEMUAN #2** |
| 07.1 | Tugas 3 | JPG valid | 200, `nota-YYYYMMDD-8hex.jpg` | 200, nama acak, tipe image/jpeg | LULUS |
| 07.2 | Tugas 3 | PNG valid | 200, `.png`, tipe image/png | sesuai | LULUS |
| 07.3 | Tugas 3 | teks bernama .jpg | 400 "File harus berupa gambar JPG atau PNG" | sesuai | LULUS |
| 07.4 | Tugas 3 | PDF bernama .jpg | 400 | 400 | LULUS |
| 07.5 | Tugas 3 | tanpa file | 400 "Foto nota wajib diunggah…" | sesuai | LULUS |
| 07.6 | Tugas 3 | file > MAX_UPLOAD_MB (12 MB) | 413 "Ukuran foto melebihi batas 5 MB" | sesuai | LULUS |
| 07.7 | Tugas 3 | dua file di field `foto` | 400 "Hanya boleh mengunggah satu foto…" | sesuai | LULUS |
| 07.8 | Tugas 3 | nama field salah (`gambar`) | 400 | 400, message sama seperti 07.7 | LULUS |
| 07.9 | Tugas 3 | Cek `backend/uploads/` | file valid ada, nama dari server | 8 file `nota-20261125-<8hex>.(jpg|png)`, ukuran = fixture, tidak ada nama klien | LULUS |
| 08.1 | Tugas 4 | Buat temp Admin | 201 | 201 (USR-004) | LULUS |
| 08.2 | Tugas 4 | Login temp Admin | 200 | 200 | LULUS |
| 08.3 | Tugas 4 | POST /expenses temp Admin | 201 | 201 (LLP-013) | LULUS |
| 08.4 | Tugas 4 | Hapus expense tsb | 200 | 200 | LULUS |
| 08.5 | Tugas 4 | Owner hapus temp Admin | 200 | 200 | LULUS |
| 08.6 | Tugas 4 | POST /expenses token lama | 401 "Akun tidak valid, silakan login ulang" | 401, message sesuai | LULUS |
| 09.1 | Cleanup | Hapus semua expense ZZ-TEST | semua terhapus | 6 dihapus, sisa 0 | LULUS |
| 09.2 | Cleanup | Hapus temp user | 200 | 200 | LULUS |
| 09.3 | Cleanup | Jumlah pengeluaran = awal | = 6 | = 6 | LULUS |
| 09.4 | Cleanup | Jumlah user = awal | = 2, tanpa sisa ZZ-TEST | = 2 | LULUS |

## 3. Temuan / bug (hanya dilaporkan, tidak diperbaiki)

**T1 — Token user yang sudah dihapus masih diterima di endpoint GET dan `/expenses/scan`.**
`backend/src/middlewares/authenticate.js:12-17` hanya `jwt.verify`, tidak cek user masih ada di DB.
Dampak: setelah Owner menghapus akun, token lamanya masih bisa `GET /expenses` (200), `GET /categories` (200), dan `POST /expenses/scan` (200 — file ikut tertulis ke `uploads/`). Yang tertolak hanya `POST /expenses` (401) karena FK `pengeluaran_id_user_fkey` di `expense.controller.js:83-85`. Perilaku jadi tidak konsisten; akun yang dicabut masih bisa membaca data & menulis file sampai token kedaluwarsa (1 hari). `GET /profile` mengembalikan 404 "Pengguna tidak ditemukan".
Catatan: 08.6 sendiri LULUS sesuai skenario tugas.

**T2 — `harga_satuan` boleh 0, pengeluaran total 0 tersimpan.**
`backend/src/validations/expense.validation.js:30` — `.min(0)`. Permintaan uji "nominal nol harus ditolak" tidak terpenuhi: `POST /expenses` dengan `harga_satuan: 0` → **201**, tersimpan `total: 0` (terbukti LLP-007/DTL-0013 saat verifikasi manual, sudah dihapus lagi). `jumlah` sudah benar (`greater(0)` di baris 36).

**T3 — File hasil `/expenses/scan` tidak pernah tercatat di DB dan tidak pernah dihapus.**
`backend/src/controllers/expense.controller.js:20-27` menulis file ke disk lalu hanya mengembalikan nama; tidak ada baris DB yang menyimpan `lampiran`. `deleteExpense` (baris 270-303) tidak menghapus file. Dampak: file yatim menumpuk di `uploads/`, tidak ada cara menghubungkan foto ke pengeluaran. (Wajar untuk Minggu 2 karena OCR belum ada, tapi perlu diingat saat Minggu 3 menyambungkan lampiran.)

**T4 — Ketidaksesuaian dokumen vs skema.** Project plan menyebut validasi "username/email sudah dipakai"; tabel `user` hanya punya `id, nama, password, role` (tidak ada kolom username/email), dan tidak ada endpoint registrasi, jadi tidak ada yang bisa diuji.

**Catatan minor**: lock `pg_advisory_xact_lock(7001)` dipakai bersama oleh pembuatan ID user dan pengeluaran (tabel berbeda) — hanya membuat serialisasi lebih lebar dari perlu, bukan bug.

## 4. File yang dibuat / diubah

Dibuat (tidak ada file aplikasi yang diubah, tidak ada commit):
- `backend/postman/Lapis-Labu-API-Tes-Minggu-2.postman_collection.json` — folder `Tes Minggu 2`, 77 request, semua pakai skrip `pm.test`.
- `backend/postman/Lapis-Labu-Tes-Minggu-2.postman_environment.json` — `baseUrl`, token (secret), id hasil response. Tanpa password literal di luar body request uji.
- `backend/postman/fixtures/make-fixtures.js` — pembuat fixture sekali pakai (JPG/PNG 1×1, teks `.jpg`, PDF `.jpg`, 12 MB `.jpg`). Fixture-nya sendiri sudah dihapus setelah tes; jalankan `node postman/fixtures/make-fixtures.js` untuk membuat ulang.
- `backend/postman/LAPORAN-TES-MINGGU-2.md` — laporan ini.

Dihapus lagi setelah tes: isi `backend/uploads/` (8 file uji) dan semua fixture.

Cara jalankan ulang:
```
cd backend
node postman/fixtures/make-fixtures.js
npx --yes newman@6 run postman/Lapis-Labu-API-Tes-Minggu-2.postman_collection.json \
  -e postman/Lapis-Labu-Tes-Minggu-2.postman_environment.json --working-dir postman
```
(Untuk Postman desktop: Import file collection di atas, lalu pindahkan isi folder `Tes Minggu 2` ke collection `Lapis Labu API`. Request lama tidak disentuh karena saya tidak menulis ke Postman desktop.)

## 5. Yang perlu Anda lakukan manual (pgAdmin)

1. Password tersimpan sebagai hash bcrypt (bukan plaintext):
```sql
SELECT id, nama, role, LEFT(password, 7) AS awalan_hash, LENGTH(password) AS panjang
FROM "user" ORDER BY id;
```
Harapan: awalan `$2b$10$`, panjang 60.

2. Pastikan tidak ada sisa data uji (harus 0 baris):
```sql
SELECT COUNT(*) FROM pengeluaran WHERE nama_toko LIKE 'ZZ-TEST%' OR catatan LIKE 'ZZ-TEST%';
SELECT COUNT(*) FROM produk WHERE nama_barang LIKE 'ZZ-TEST%';
SELECT COUNT(*) FROM "user" WHERE nama LIKE 'ZZ-TEST%';
SELECT id, nama_barang FROM produk WHERE satuan_harga = 0;   -- cek sisa temuan T2
```

3. Bukti T2 (opsional, di DB): setelah bug diperbaiki, ulangi
`POST /expenses` dengan `harga_satuan: 0` dan pastikan tidak ada baris baru di `pengeluaran`.
