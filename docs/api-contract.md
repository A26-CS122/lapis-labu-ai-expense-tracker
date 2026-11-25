# Kontrak API — Lapis Labu (Back-End Express.js)

**Status: Draf, menunggu persetujuan tim FE / Gen AI / Data Science.**
Disusun dari kode aktual (`backend/src/routes`, `controllers`, `validations`) per 25 Nov 2026. Kalau kode berubah, dokumen ini wajib ikut diperbarui.

Cakupan dokumen: **hanya endpoint yang benar-benar ada di kode sekarang** (Minggu 1–2). Fitur Minggu 3–4 ada di bagian [Belum tersedia](#7-belum-tersedia-minggu-34).

---

## 1. Konvensi Umum

| Aspek | Ketentuan |
|---|---|
| Base URL (lokal) | `http://localhost:3000/api/v1` |
| Format body | `application/json` (kecuali `POST /expenses/scan` → `multipart/form-data`) |
| Format response | `application/json; charset=utf-8` |
| Nama field | `snake_case` (`nama_toko`, `harga_satuan`, `total_data`) |
| Autentikasi | Header `Authorization: Bearer <token>` (JWT, masa berlaku dari `JWT_EXPIRES_IN`, bawaan `1d`) |
| Zona waktu tanggal | Tanggal nota divalidasi terhadap hari ini **WIB (Asia/Jakarta)**, format `YYYY-MM-DD` |
| ID entitas | Dibuat server, pola `PREFIX-NNN` (lihat [Catatan desain](#8-catatan-desain)) |

### 1.1 Bentuk response sukses

```json
{
  "status": "success",
  "message": "Pesan dalam Bahasa Indonesia",
  "data": {}
}
```

`data` boleh `null` (mis. DELETE), boleh array, boleh objek. `GET /expenses` menambah kunci `pagination` di level atas (di luar `data`).

### 1.2 Bentuk response error

```json
{
  "status": "error",
  "message": "Pesan kesalahan"
}
```

Kesalahan validasi menambah array `errors`:

```json
{
  "status": "error",
  "message": "Validasi gagal",
  "errors": [
    { "field": "items.0.harga_satuan", "message": "Harga satuan wajib diisi" }
  ]
}
```

`field` memakai path Joi, jadi elemen array ditulis dengan indeks (`items.0.jumlah`).

### 1.3 Kode HTTP yang dipakai

| Kode | Arti di API ini |
|---|---|
| 200 | Sukses (GET, PUT, DELETE) |
| 201 | Berhasil membuat resource (`POST /expenses`, `POST /users`) |
| 400 | Validasi gagal, JSON rusak, field tidak valid, unggahan tidak valid, aksi terlarang secara aturan bisnis |
| 401 | Token tidak ada / tidak valid / kedaluwarsa, login gagal, akun pembuat sudah tidak ada |
| 403 | Role tidak berhak |
| 404 | Resource atau endpoint tidak ditemukan |
| 409 | Konflik: hapus user yang masih punya riwayat pengeluaran |
| 413 | Foto melebihi `MAX_UPLOAD_MB` |
| 500 | Kesalahan server / database |

Catatan penting soal 400 vs 401: **password lama salah pada `PUT /profile/password` dijawab 400**, bukan 401, karena sesi (token) masih sah — yang salah hanya input.

---

## 2. Health

### `GET /health`
Tanpa autentikasi. Untuk cek proses hidup.

Response `200`:
```json
{ "status": "success", "message": "Server jalan" }
```

### `GET /health/db`
Tanpa autentikasi. Cek koneksi database + jumlah baris tabel `user`.

Response `200`:
```json
{
  "status": "success",
  "message": "Database terhubung",
  "data": { "jumlah_user": 2 }
}
```
Response `500`: `"Database tidak dapat dihubungi"`.

---

## 3. Autentikasi

### `POST /auth/login`
Tanpa autentikasi. Login dengan **ID user**, bukan username/email.

Body:

| Field | Tipe | Wajib | Batas |
|---|---|---|---|
| `id_user` | string | ya | di-trim, maks 50 karakter |
| `password` | string | ya | maks 100 karakter |

Contoh request:
```json
{ "id_user": "USR-001", "password": "<password>" }
```

Response `200`:
```json
{
  "status": "success",
  "message": "Login berhasil",
  "data": {
    "token": "<token>",
    "user": { "id": "USR-001", "nama": "Tina", "role": "Admin" }
  }
}
```

Error:
| Kode | Pesan | Sebab |
|---|---|---|
| 400 | `Validasi gagal` + `errors` | `id_user`/`password` kosong atau tidak dikirim |
| 400 | `Format JSON tidak valid` | Body bukan JSON yang bisa diparse |
| 401 | `ID user atau password salah` | ID tidak ada **atau** password salah (sengaja tidak dibedakan) |

Front-End menyimpan `token` lalu mengirimnya sebagai `Authorization: Bearer <token>`.

---

## 4. Kategori

Kategori **read-only** (lihat [Catatan desain](#8-catatan-desain)). Hanya ada endpoint baca.

### `GET /categories`
Role: **Admin, Owner**.

Response `200`:
```json
{
  "status": "success",
  "message": "Kategori berhasil diambil",
  "data": [
    { "id": "KAT-001", "nama": "Bahan Baku" },
    { "id": "KAT-002", "nama": "Kemasan" },
    { "id": "KAT-003", "nama": "Operasional" },
    { "id": "KAT-004", "nama": "Lainnya" }
  ]
}
```
Perhatikan: nama field di response adalah **`nama`**, bukan `nama_kategori` (alias dari kolom `nama_kategori`). Urut berdasarkan `id`.

Error: `401` (tanpa/ token tidak valid), `403` (role lain), `500`.

### `GET /categories/:id`
Role: **Admin, Owner**. `:id` contoh `KAT-001`.

Response `200`:
```json
{
  "status": "success",
  "message": "Kategori berhasil diambil",
  "data": { "id": "KAT-001", "nama_kategori": "Bahan Baku" }
}
```
Perhatikan: di endpoint ini field bernama **`nama_kategori`** (tanpa alias). Perbedaan dengan `GET /categories` disengaja mengikuti kode yang ada.

Error:
| Kode | Pesan |
|---|---|
| 401 | `Token tidak ditemukan, silakan login` / `Token tidak valid atau sudah kedaluwarsa` |
| 403 | `Anda tidak memiliki akses ke fitur ini` |
| 404 | `Kategori tidak ditemukan` |

---

## 5. Pengeluaran

### `GET /expenses`
Role: **Admin, Owner**. Query opsional, semuanya bisa digabung.

| Query | Tipe | Batas | Arti |
|---|---|---|---|
| `search` | string | maks 100 | Cari di `nama_toko` **atau** `nama_barang` (ILIKE, tidak peka huruf besar/kecil) |
| `tahun` | integer | 2000–2100 | Filter tahun tanggal nota |
| `bulan` | integer | 1–12 | Filter bulan |
| `minggu` | integer | 1–53 | Filter minggu ISO |
| `hari` | string | `YYYY-MM-DD` valid | Filter tanggal persis |
| `kategori_id` | string | maks 50 | Hanya pengeluaran yang punya item berkategori ini |
| `page` | integer | ≥ 1, bawaan `1` | Halaman |
| `limit` | integer | 1–100, bawaan `10` | Jumlah per halaman |

Contoh: `GET /expenses?search=beras&bulan=11&tahun=2026&page=1&limit=10`

Response `200`:
```json
{
  "status": "success",
  "message": "Daftar pengeluaran berhasil diambil",
  "data": [
    {
      "id": "LLP-006",
      "tanggal": "2026-11-24",
      "nama_toko": "Pasar Minggu",
      "total": 45000,
      "kategori": ["Bahan Baku", "Kemasan"]
    }
  ],
  "pagination": { "page": 1, "limit": 10, "total_data": 6, "total_page": 1 }
}
```
Urutan: `tanggal_nota` terbaru dulu, lalu `id` terbaru. `total` dan angka lain dikirim sebagai **number**, bukan string. `kategori` berupa array nama kategori unik, terurut abjad.

Error: `400 Validasi gagal` + `errors` bila query tidak sesuai batas, `401`, `403`, `500`.

### `POST /expenses`
Role: **Admin** (Owner → `403`).

Body:

| Field | Tipe | Wajib | Batas |
|---|---|---|---|
| `tanggal` | string | ya | `YYYY-MM-DD`, harus tanggal nyata, **tidak boleh masa depan** (acuan WIB) |
| `nama_toko` | string | tidak | di-trim, maks 150, boleh `""`/`null` |
| `catatan` | string | tidak | di-trim, maks 1000, boleh `""`/`null` |
| `lampiran` | string | tidak | pola `^[A-Za-z0-9._-]{1,200}$` (hanya nama file aman), boleh `""`/`null` |
| `items` | array | ya | minimal 1 elemen |
| `items[].nama_barang` | string | ya | di-trim, maks 150 |
| `items[].harga_satuan` | integer | ya | **1** – 2147483647 (0 dan negatif ditolak: `Harga satuan harus lebih dari 0`) |
| `items[].jumlah` | number | ya | > 0, maks 99999999, 2 desimal |
| `items[].kategori_id` | string | ya | di-trim, maks 50, **harus ada** di tabel kategori |

Contoh request:
```json
{
  "tanggal": "2026-11-25",
  "nama_toko": "Pasar Minggu",
  "catatan": "belanja mingguan",
  "lampiran": null,
  "items": [
    { "nama_barang": "Beras 5kg", "harga_satuan": 15000, "jumlah": 2, "kategori_id": "KAT-001" }
  ]
}
```

Response `201`: objek detail pengeluaran (bentuk sama seperti `GET /expenses/:id`).

Error:
| Kode | Pesan | Sebab |
|---|---|---|
| 400 | `Validasi gagal` + `errors` | Field tidak sesuai aturan di tabel atas |
| 400 | `Kategori tidak valid` | `kategori_id` tidak ada di DB (FK) |
| 401 | `Token tidak ditemukan…` / `Token tidak valid…` | Masalah token |
| 401 | `Akun tidak valid, silakan login ulang` | Akun pembuat token sudah dihapus (dicek di middleware `authenticate`) |
| 403 | `Anda tidak memiliki akses ke fitur ini` | Role Owner |
| 500 | `Terjadi kesalahan pada server` | — |

Field yang tidak dikenal **dibuang diam-diam** (`stripUnknown`), tidak menghasilkan error. Perhitungan `subtotal` dan `total` dilakukan server: `subtotal = round(harga_satuan × jumlah)`, `total = Σ subtotal`. Klien **tidak boleh** mengirim `subtotal`/`total`.

### `POST /expenses/scan`
Role: **Admin** (Owner → `403`, dicek **sebelum** file dibaca).
Content-Type: `multipart/form-data`.

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `foto` | file | ya | tepat 1 file, JPG atau PNG, maks `MAX_UPLOAD_MB` (bawaan 5 MB) |

Tipe file ditentukan dari **isi file (magic bytes)**, bukan ekstensi atau `Content-Type` dari klien. Teks yang dinamai `.jpg` atau PDF yang dinamai `.jpg` ditolak.

Contoh: `curl -F "foto=@nota.jpg" -H "Authorization: Bearer <token>" http://localhost:3000/api/v1/expenses/scan`

Response `200`:
```json
{
  "status": "success",
  "message": "Foto nota berhasil diunggah",
  "data": {
    "lampiran": "nota-20261125-1a2b3c4d.jpg",
    "tipe": "image/jpeg",
    "ukuran_byte": 185
  }
}
```
Nama file dibuat server (`nota-YYYYMMDD-<8 hex>.<jpg|png>`) dan disimpan di folder `uploads/` (atau `UPLOAD_DIR`). Nama dari klien tidak pernah dipakai.

**Belum ada OCR.** Endpoint ini hanya memvalidasi dan menyimpan foto. Response **tidak** berisi nominal, tanggal, atau kategori hasil pembacaan — itu Minggu 3. Front-End jangan mengharapkan field tersebut.

Error:
| Kode | Pesan |
|---|---|
| 400 | `Foto nota wajib diunggah (field: foto)` — tidak ada file |
| 400 | `File harus berupa gambar JPG atau PNG` — isi bukan JPG/PNG |
| 400 | `Hanya boleh mengunggah satu foto pada field foto` — lebih dari 1 file atau nama field salah |
| 413 | `Ukuran foto melebihi batas 5 MB` (angka mengikuti `MAX_UPLOAD_MB`) |
| 401 | masalah token |
| 403 | role Owner |

Catatan: file hasil unggahan **belum tercatat di database**. Nama `lampiran` yang dikembalikan bisa dipakai sebagai nilai `lampiran` saat `POST /expenses` (pola nama sudah lolos validasi).

### `GET /expenses/:id`
Role: **Admin, Owner**.

Response `200`:
```json
{
  "status": "success",
  "message": "Detail pengeluaran berhasil diambil",
  "data": {
    "id": "LLP-006",
    "tanggal": "2026-11-24",
    "nama_toko": "Pasar Minggu",
    "total": 45000,
    "lampiran": "nota-20261124-1a2b3c4d.jpg",
    "catatan": "belanja mingguan",
    "dibuat_oleh": "USR-001",
    "items": [
      {
        "id": "DTL-0012",
        "nama_barang": "Beras 5kg",
        "harga_satuan": 15000,
        "jumlah": 2,
        "subtotal": 30000,
        "kategori_id": "KAT-001",
        "kategori": "Bahan Baku"
      }
    ]
  }
}
```
Error: `401`, `403`, `404 Pengeluaran tidak ditemukan`, `500`.

### `PUT /expenses/:id`
Role: **Admin**. Body **identik** dengan `POST /expenses` (semua item lama dihapus lalu diganti item baru; ID item/produk baru dibuat server).

Response `200` dengan `message: "Pengeluaran berhasil diubah"` dan `data` berbentuk detail.

Error: sama seperti `POST /expenses`, ditambah `404 Pengeluaran tidak ditemukan`.

### `DELETE /expenses/:id`
Role: **Admin**.

Response `200`:
```json
{ "status": "success", "message": "Pengeluaran berhasil dihapus", "data": null }
```
Detail dan produk terkait ikut terhapus. Bila `lampiran` terisi, file fotonya di `uploads/` juga dihapus (nama divalidasi pola aman dulu, kegagalan hapus file tidak menggagalkan response).

Error: `401`, `403`, `404 Pengeluaran tidak ditemukan`, `500`.

---

## 6. Profil dan Pengguna

### `GET /profile`
Role: **Admin, Owner**. Profil milik token yang dipakai.

Response `200`:
```json
{ "status": "success", "message": "Profil berhasil diambil", "data": { "id": "USR-001", "nama": "Tina", "role": "Admin" } }
```
Error: `401`, `404 Pengguna tidak ditemukan` (akun sudah dihapus tapi token masih berlaku), `403` untuk role di luar Admin/Owner, `500`.

### `PUT /profile`
Role: **Admin, Owner**. Hanya `nama` yang bisa diubah.

| Field | Tipe | Wajib | Batas |
|---|---|---|---|
| `nama` | string | ya | di-trim, 1–100 karakter |

Field lain (termasuk `role`, `id`) **diabaikan** — mengirim `role` tidak mengubah role dan tidak menghasilkan error. Response `200` berisi `id, nama, role` terbaru, `message: "Profil berhasil diubah"`.

Error: `400 Validasi gagal` + `errors` (mis. `nama` kosong), `401`, `404`, `500`.

### `PUT /profile/password`
Role: **Admin, Owner**.

| Field | Tipe | Wajib | Batas |
|---|---|---|---|
| `password_lama` | string | ya | maks 100 |
| `password_baru` | string | ya | 8–100 karakter, **tidak boleh sama** dengan `password_lama` |

Response `200`: `{ "status": "success", "message": "Password berhasil diubah", "data": null }`

Error:
| Kode | Pesan | Sebab |
|---|---|---|
| 400 | `Validasi gagal` + `errors` | `password_baru` < 8 karakter, sama dengan lama, atau field kosong |
| 400 | `Password lama salah` | `password_lama` tidak cocok |
| 401 | masalah token | |
| 404 | `Pengguna tidak ditemukan` | |
| 500 | `Terjadi kesalahan pada server` | |

Setelah ganti password, **token lama tetap berlaku** sampai kedaluwarsa (tidak ada daftar token yang dicabut). Front-End sebaiknya meminta user login ulang.

### `GET /users`
Role: **Owner** (Admin → `403`). Daftar semua user, urut `id`.

Response `200`:
```json
{
  "status": "success",
  "message": "Daftar pengguna berhasil diambil",
  "data": [
    { "id": "USR-001", "nama": "Tina", "role": "Admin" },
    { "id": "USR-002", "nama": "Owner Lapis Labu", "role": "Owner" }
  ]
}
```
Tidak ada endpoint paginasi. Field `password` **tidak pernah** dikirim di response mana pun.

### `GET /users/:id`
Role: **Owner**. Response `200` berisi satu objek `{ id, nama, role }`, `message: "Pengguna berhasil diambil"`. Error: `404 Pengguna tidak ditemukan`.

### `POST /users`
Role: **Owner**.

| Field | Tipe | Wajib | Batas |
|---|---|---|---|
| `nama` | string | ya | di-trim, 1–100 |
| `password` | string | ya | 8–100 |
| `role` | string | ya | `Admin` atau `Owner` (peka huruf besar/kecil) |

Contoh:
```json
{ "nama": "Budi", "password": "<password>", "role": "Admin" }
```

Response `201`:
```json
{ "status": "success", "message": "Pengguna berhasil ditambahkan", "data": { "id": "USR-003", "nama": "Budi", "role": "Admin" } }
```
ID dibuat server (`MAX+1`). **Jangan** memakai ID dari hitungan klien.

Error: `400 Validasi gagal` + `errors` (mis. `nama` kosong, `role: "Manager"` → `"Role harus Admin atau Owner"`, password 5 karakter), `401`, `403`, `500`.

### `PUT /users/:id`
Role: **Owner**.

| Field | Tipe | Wajib | Batas |
|---|---|---|---|
| `nama` | string | ya | di-trim, 1–100 |
| `role` | string | ya | `Admin` / `Owner` |

Aturan bisnis: Owner **tidak boleh mengubah role akunnya sendiri** → `400 Anda tidak dapat mengubah role akun sendiri`. (Mengubah `nama` sendiri tetap boleh selama `role` yang dikirim sama dengan role sekarang.)

Response `200`: `{ id, nama, role }` terbaru, `message: "Pengguna berhasil diubah"`.
Error: `400` (validasi atau aturan role sendiri), `401`, `403`, `404 Pengguna tidak ditemukan`, `500`.

### `PUT /users/:id/password`
Role: **Owner**. Reset password user lain tanpa perlu password lama.

| Field | Tipe | Wajib | Batas |
|---|---|---|---|
| `password_baru` | string | ya | 8–100 |

Response `200`: `{ "status": "success", "message": "Password berhasil direset", "data": null }`.
Error: `400 Validasi gagal`, `401`, `403`, `404`, `500`.

### `DELETE /users/:id`
Role: **Owner**.

Aturan bisnis: tidak boleh menghapus akun sendiri → `400 Anda tidak dapat menghapus akun sendiri`.

Response `200`: `{ "status": "success", "message": "Pengguna berhasil dihapus", "data": null }`.

Error:
| Kode | Pesan | Sebab |
|---|---|---|
| 400 | `Anda tidak dapat menghapus akun sendiri` | `:id` = user pemilik token |
| 401 | masalah token | |
| 403 | bukan Owner | |
| 404 | `Pengguna tidak ditemukan` | ID tidak ada |
| 409 | `Akun tidak dapat dihapus karena sudah memiliki riwayat pengeluaran` | Masih dirujuk tabel `pengeluaran` (`ON DELETE RESTRICT`) |
| 500 | `Terjadi kesalahan pada server` | |

### Token user yang sudah dihapus

Middleware `authenticate` memverifikasi JWT **lalu** memastikan baris user-nya masih ada di database. Token milik user yang sudah dihapus Owner langsung ditolak di **semua** endpoint dengan `401 Akun tidak valid, silakan login ulang` — tidak perlu menunggu token kedaluwarsa.

Konsekuensi yang perlu diketahui FE: setelah akun dihapus, request apa pun dari sesi lama akan gagal `401`, jadi FE harus mengarahkan pengguna ke halaman login. Biaya satu query `SELECT id FROM "user" WHERE id = $1` per request ber-token.

## 7. Belum tersedia (Minggu 3–4)

Jangan dipakai / jangan diandalkan dulu. Request ke path ini akan dijawab `404 Endpoint tidak ditemukan`.

| Fitur | Status |
|---|---|
| Rekap pengeluaran (hari ini / minggu ini / bulan ini, grafik kategori) | belum ada |
| Notifikasi pengingat pencatatan harian | belum ada |
| Integrasi FastAPI Gen AI: OCR nota & klasifikasi kategori otomatis | belum ada (`POST /expenses/scan` baru menyimpan foto) |
| Integrasi FastAPI Data Science (prediksi/rekomendasi) | belum ada |
| Tabel & riwayat `ai_logs` | belum ada |
| Ekspor PDF | belum ada |
| Deploy / HTTPS | belum ada |

Yang **sudah** ada lebih awal dari jadwal: `search` + filter `tahun/bulan/minggu/hari/kategori_id` pada `GET /expenses` (bagian dari rencana Minggu 3).

---

## 8. Catatan desain

### 8.1 Kategori read-only (penyimpangan sadar dari tugas CRUD kategori)
Tabel `kategori_barang` dikunci oleh skema database:

- `CHECK (nama_kategori IN ('Bahan Baku','Kemasan','Operasional','Lainnya'))` — nama di luar 4 nilai itu selalu ditolak DB (error `23514`).
- `UNIQUE (nama_kategori)` — menambah nama yang sudah ada ditolak (`23505`).
- `PRIMARY KEY (id)` — ID `KAT-001..KAT-004` sudah terpakai.
- `produk.id_kategori → kategori_barang.id` dengan `ON DELETE RESTRICT` — kategori yang dipakai produk tidak bisa dihapus (`23503`).

Karena itu POST/PUT/DELETE kategori tidak dibuat: endpoint-nya hanya akan menjadi pembungkus error DB. Kategori tetap 4 dan dikelola lewat seed/migrasi. Konsekuensi untuk FE: **jangan** menyediakan UI tambah/ubah/hapus kategori.

### 8.2 ID dibuat server dengan pola `MAX+1`
Semua ID baru (`LLP-###`, `USR-###`, `PRD-###`, `DTL-####`) dihitung server sebagai `MAX(nomor) + 1` di dalam transaksi, dilindungi `pg_advisory_xact_lock(7001)`. Klien **tidak boleh** mengirim atau menebak ID; selalu baca ID dari response.

### 8.3 Tidak ada kolom `username` / `email`
Tabel `user` hanya punya `id, nama, password, role`. Login memakai `id_user` (mis. `USR-001`). Project plan yang menyebut validasi "username/email sudah dipakai" **tidak sesuai skema** — tidak ada endpoint registrasi dan tidak ada kolom untuk itu. Front-End tidak boleh menampilkan form email/username.

### 8.4 Password tidak pernah keluar dari API
Response tidak pernah memuat field `password`. Password disimpan sebagai hash bcrypt (`$2b$10$…`, panjang 60) dan hanya dibandingkan lewat `bcrypt.compare`.

### 8.5 Foto unggahan belum terhubung ke pengeluaran
`POST /expenses/scan` menulis file ke disk dan mengembalikan namanya, tetapi tidak menyimpan baris DB — penghubungan ke pengeluaran dilakukan klien dengan mengirim `lampiran` saat `POST /expenses`. Sisi sebaliknya sudah beres: `DELETE /expenses/:id` ikut menghapus file lampirannya. Yang masih bisa menumpuk hanya file hasil `/scan` yang tidak pernah dipakai di pengeluaran.

### 8.6 Hal yang perlu disepakati dengan tim lain
1. Apakah `GET /categories` perlu diseragamkan memakai `nama_kategori` (sekarang `nama`) agar sama dengan `GET /categories/:id`.
2. ~~Apakah token user terhapus harus langsung ditolak~~ — **sudah diputuskan**: ditolak `401` di semua endpoint.
3. ~~Apakah `harga_satuan = 0` harus ditolak~~ — **sudah diputuskan**: ditolak (`min(1)`), sesuai Rencana Pengujian project plan ("nominal kosong, nol, negatif, atau berisi huruf" harus ditolak).
