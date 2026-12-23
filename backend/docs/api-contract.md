# Kontrak API — Lapis Labu (Back-End Express.js)

**Versi 0.5 — Draf, menunggu persetujuan tim FE / Gen AI / Data Science.**
Disusun dari kode aktual (`backend/src/routes`, `controllers`, `validations`) per 30 Nov 2026. Kalau kode berubah, dokumen ini wajib ikut diperbarui.

Cakupan dokumen: **hanya endpoint yang benar-benar ada di kode sekarang**. Fitur yang belum ada ada di bagian [Belum tersedia](#8-belum-tersedia).

## Perubahan dari v0.1

| Bagian | Perubahan |
|---|---|
| Login | Body `id_user` diganti **`email`**; akun `Nonaktif` ditolak `403` |
| Pengguna | Objek pengguna kini memuat **`email`** dan **`status`**; `GET /users` dapat filter `q`, `role`, `status` + `total_pengguna` |
| `authenticate` | Role diambil dari **database** (bukan token); akun `Nonaktif`/terhapus → `401` |
| Daftar pengeluaran | Query baru `dari`/`sampai`; `search` juga mencocokkan `id` nota dan `catatan`; baris dapat `jumlah_barang` dan `dibuat_oleh` objek; respons dapat `ringkasan` dan `rekap_kategori` |
| Ringkasan beranda | Endpoint baru **`GET /expenses/summary`** |
| Detail pengeluaran | `dibuat_oleh` dari string menjadi `{ id, nama }`; field baru `lampiran_info`; endpoint baru **`GET /expenses/:id/lampiran`** |
| Unggah foto | Field utama **`receipt`** (`foto` tetap diterima); batas **10 MB** (dulu 5 MB); endpoint baru **`POST /expenses/upload`** |
| Kategori | `GET /categories/:id` memakai field **`nama`** (dulu `nama_kategori`) |
| Zona waktu | **WITA (Asia/Makassar)**, dulu WIB |
| CORS | Dapat dibatasi lewat `CORS_ORIGIN` |

## Perubahan dari v0.2

| Bagian | Perubahan |
|---|---|
| Notifikasi | Endpoint baru **`GET /notifications`**, **`PATCH /notifications/read`**, **`PATCH /notifications/settings`** (khusus Admin). Dihitung dari data pengeluaran, tanpa tabel baru. |

## Perubahan dari v0.3

| Bagian | Perubahan |
|---|---|
| `POST /expenses/scan` | **Sekarang memanggil FastAPI Gen AI** (`/api/scan-nota`): OCR + klasifikasi kategori. Respons dapat `hasil_ai`. Foto tetap tersimpan walau AI gagal. |
| `POST /expenses/klasifikasi` | Endpoint baru: prediksi kategori satu teks barang lewat FastAPI `/api/klasifikasi`. |
| `ai_logs` | Setiap panggilan `/scan` dicatat (id `AIL-###`, status `success`/`failed`/`timeout`, `durasi_ms`, `hasil` JSON). |
| Env | `AI_SERVICE_URL` (bawaan `http://localhost:8000`), `AI_TIMEOUT_MS` (bawaan 30000). |

## Perubahan dari v0.4

| Bagian | Perubahan |
|---|---|
| `GET /expenses/insights` | Endpoint baru: komposisi kategori + persentase, rata-rata per hari, total per minggu, `rekomendasi` teks, dan blok `prediksi` dari layanan DS. |
| Integrasi DS | `src/services/ds.service.js` memanggil `POST {DS_SERVICE_URL}/api/prediksi`. Prediksi gagal/lambat **tidak** menggagalkan endpoint: `prediksi.status` = `success`/`failed`/`timeout`/`tidak_dikonfigurasi`/`tidak_ada_data`, dan `rekomendasi` tetap dihitung dari data sendiri. |
| Env | `DS_SERVICE_URL` (kosong = prediksi tidak dipakai), `DS_TIMEOUT_MS` (bawaan 15000). |

## Perubahan dari v0.5

| Bagian | Perubahan |
|---|---|
| `POST /expenses` | Menolak nota yang sama dicatat dua kali dengan **`409`**. Nota dikenali dari **foto notanya**: nama berkas lampiran kini diturunkan dari sidik SHA-256 isi foto (`nota-<16 hex>.jpg`), bukan acak. Foto yang sama → nama sama → ditolak. Toko, tanggal, atau barang yang sama **tetap boleh** karena itu nota berbeda. Pesan: `Foto nota ini sudah pernah disimpan sebagai pengeluaran LLP-xxx pada 8 November 2026 di <toko>. Satu foto nota hanya boleh dicatat sekali; periksa daftar pengeluaran atau pakai foto nota yang berbeda.` |
| `PUT /expenses/:id` | Menolak `409` bila lampiran diganti menjadi foto yang sudah dipakai pengeluaran lain. Memakai foto sendiri tetap boleh. |

---

## 1. Konvensi Umum

| Aspek | Ketentuan |
|---|---|
| Base URL (lokal) | `http://localhost:3000/api/v1` |
| Format body | `application/json` (kecuali `POST /expenses/upload` dan `POST /expenses/scan` → `multipart/form-data`) |
| Format response | `application/json; charset=utf-8` |
| Nama field | `snake_case` (`nama_toko`, `harga_satuan`, `total_data`) |
| Autentikasi | Header `Authorization: Bearer <token>` (JWT, masa berlaku dari `JWT_EXPIRES_IN`, bawaan `1d`) |
| Zona waktu tanggal | Tanggal nota divalidasi terhadap hari ini **WITA (Asia/Makassar, UTC+8)**, format `YYYY-MM-DD` |
| CORS | Origin diizinkan diatur lewat env `CORS_ORIGIN` (daftar dipisah koma). Kosong = semua origin diizinkan (pengembangan) |
| ID entitas | Dibuat server, pola `PREFIX-NNN` (lihat [Catatan desain](#8-catatan-desain)) |

### 1.1 Bentuk response sukses

```json
{
  "status": "success",
  "message": "Pesan dalam Bahasa Indonesia",
  "data": {}
}
```

`data` boleh `null` (mis. DELETE), boleh array, boleh objek. `GET /expenses` menambah kunci `pagination`, `ringkasan`, dan `rekap_kategori` di level atas (di luar `data`); `GET /users` menambah `total_pengguna`.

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
| 401 | Token tidak ada / tidak valid / kedaluwarsa, login gagal, akun pembuat sudah tidak ada atau `Nonaktif` |
| 403 | Role tidak berhak, atau login akun `Nonaktif` dengan password benar |
| 404 | Resource atau endpoint tidak ditemukan |
| 409 | Konflik: email sudah dipakai, atau hapus user yang masih punya riwayat data |
| 413 | Foto melebihi `MAX_UPLOAD_MB` (bawaan 10 MB) |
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
Tanpa autentikasi. Login dengan **email** dan password.

Body:

| Field | Tipe | Wajib | Batas |
|---|---|---|---|
| `email` | string | ya | di-trim, dihuruf-kecilkan, format email (TLD tidak diperiksa, `.test` lolos), maks 100 karakter |
| `password` | string | ya | maks 100 karakter |

Contoh request:
```json
{ "email": "admin@lapislabu.test", "password": "<password>" }
```

Pencocokan email tidak peka huruf besar/kecil (`LOWER(email) = LOWER($1)`).

Response `200`:
```json
{
  "status": "success",
  "message": "Login berhasil",
  "data": {
    "token": "<token>",
    "user": { "id": "USR-001", "nama": "Tina", "email": "admin@lapislabu.test", "role": "Admin", "status": "Aktif" }
  }
}
```

Payload JWT tetap `{ id, role }`, tetapi role yang **dipakai** server selalu dibaca ulang dari database (lihat [Token dan status akun](#token-dan-status-akun)).

Error:
| Kode | Pesan | Sebab |
|---|---|---|
| 400 | `Validasi gagal` + `errors` | `email`/`password` kosong, tidak dikirim, atau format email salah (`Format email tidak valid`) |
| 400 | `Format JSON tidak valid` | Body bukan JSON yang bisa diparse |
| 401 | `Email atau kata sandi yang Anda masukkan salah.` | Email tidak terdaftar **atau** password salah (sengaja tidak dibedakan) |
| 403 | `Akun Anda nonaktif. Silakan hubungi Owner.` | Password benar, tetapi `status` akun `Nonaktif` |
| 429 | `Terlalu banyak percobaan login. Coba lagi dalam N menit.` | Kegagalan ke-6 untuk IP + email yang sama dalam jendela 15 menit; respons memuat header `Retry-After` (detik) |

Urutan pemeriksaan: email+password diperiksa lebih dulu, status akun **baru** dicek setelah password benar. Jadi akun nonaktif yang passwordnya salah tetap dijawab `401`, bukan `403`.

Seluruh endpoint juga dibatasi 1000 permintaan per IP per 15 menit (`RATE_MAKS`, `RATE_JENDELA_MENIT`); lebih dari itu `429` dengan `Retry-After`.

Pembatasan percobaan dan kontrol keamanan lain dijelaskan di [`catatan-keamanan.md`](catatan-keamanan.md): pesan gagal generik, waktu balas seragam lewat hash dummy, maksimal 5 kegagalan per IP + email per 15 menit, serta kebijakan password 8–16 karakter dengan huruf dan angka.

Front-End menyimpan `token` lalu mengirimnya sebagai `Authorization: Bearer <token>`.

---

### `POST /auth/logout`
Role: **Admin, Owner**. Mencabut token yang sedang dipakai. Token diberi `jti` saat login dan masuk daftar cabut sampai `exp`-nya lewat.

Response `200`: `{ "status": "success", "message": "Logout berhasil, token tidak berlaku lagi", "data": { "tercabut": true } }`

Setelah logout, token yang sama dipakai lagi → `401 Token sudah tidak berlaku, silakan login ulang`.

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
  "data": { "id": "KAT-001", "nama": "Bahan Baku" }
}
```
Nama field **`nama`**, sama dengan `GET /categories` (v0.1 memakai `nama_kategori`; diseragamkan di v0.2).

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
| `dari` | string | `YYYY-MM-DD` valid | Tanggal nota ≥ `dari` |
| `sampai` | string | `YYYY-MM-DD` valid | Tanggal nota ≤ `sampai` |
| `search` | string | maks 100 | Cari di `nama_toko`, **`id` nota**, **`catatan`**, **`nama_barang` item** (ILIKE, tidak peka huruf besar/kecil) |
| `tahun` | integer | 2000–2100 | Filter tahun tanggal nota |
| `bulan` | integer | 1–12 | Filter bulan |
| `minggu` | integer | 1–53 | Filter minggu ISO |
| `hari` | string | `YYYY-MM-DD` valid | Filter tanggal persis |
| `kategori_id` | string | maks 50 | Hanya pengeluaran yang punya item berkategori ini |
| `page` | integer | ≥ 1, bawaan `1` | Halaman |
| `limit` | integer | 1–100, bawaan `10` | Jumlah per halaman |

`dari` dan `sampai` boleh dikirim salah satu saja. Bila keduanya ada dan `sampai < dari` → `400 Tanggal akhir tidak boleh sebelum tanggal awal`. Semua filter digabung dengan AND.

Contoh: `GET /expenses?dari=2026-11-01&sampai=2026-11-30&search=beras&page=1&limit=10`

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
      "kategori": ["Bahan Baku", "Kemasan"],
      "jumlah_barang": 2,
      "dibuat_oleh": { "id": "USR-001", "nama": "Tina" }
    }
  ],
  "ringkasan": { "total": 4850000, "jumlah_transaksi": 42 },
  "rekap_kategori": [
    { "kategori_id": "KAT-001", "kategori": "Bahan Baku", "total": 3100000 }
  ],
  "pagination": { "page": 1, "limit": 10, "total_data": 6, "total_page": 1 }
}
```

Urutan: `tanggal_nota` terbaru dulu, lalu `id` terbaru. `total`, `jumlah_barang`, dan angka lain dikirim sebagai **number**, bukan string. `kategori` berupa array nama kategori unik, terurut abjad.

`ringkasan` dan `rekap_kategori` dihitung atas **seluruh hasil terfilter, bukan hanya halaman yang dikirim**:
- `ringkasan.total` = Σ `total_harga` nota yang cocok; `ringkasan.jumlah_transaksi` = banyak nota yang cocok.
- `rekap_kategori` = Σ `subtotal` item per kategori pada nota yang cocok, hanya kategori bertotal > 0, urut `kategori_id`.

Keputusan desain: bila filter `kategori_id` dipakai, nota yang cocok dihitung **penuh** (semua itemnya). Akibatnya `rekap_kategori` bisa memuat kategori lain pada nota bercampur. Ini disengaja: angka `ringkasan` harus sama dengan daftar nota yang tampil.

Error: `400 Validasi gagal` + `errors` bila query tidak sesuai batas, `400 Tanggal akhir tidak boleh sebelum tanggal awal`, `401`, `403`, `500`.

### `GET /expenses/summary`
Role: **Admin, Owner**. Ringkasan untuk halaman Beranda. Tanpa parameter. "Hari ini" menurut **WITA**.

Response `200`:
```json
{
  "status": "success",
  "message": "Ringkasan pengeluaran berhasil diambil",
  "data": {
    "periode": { "hari_ini": "2026-11-29", "minggu_dari": "2026-11-23", "minggu_sampai": "2026-11-29",
                 "bulan_dari": "2026-11-01", "bulan_sampai": "2026-11-30", "bulan_label": "November 2026" },
    "total": { "hari_ini": 185000, "minggu_ini": 1240000, "bulan_ini": 4850000 },
    "grafik_7_hari": [ { "tanggal": "2026-11-23", "hari": "Sen", "total": 0 } ],
    "kategori_teratas": { "kategori_id": "KAT-001", "kategori": "Bahan Baku", "total": 3100000 },
    "terbaru": [
      { "id": "LLP-006", "tanggal": "2026-11-29", "nama_toko": "Toko Bahan Kue", "total": 185000,
        "jumlah_barang": 2, "dibuat_oleh": { "id": "USR-001", "nama": "Tina" } }
    ]
  }
}
```

- `total.*` = Σ `total_harga` nota pada rentangnya. Minggu dihitung **Senin–Minggu**.
- `grafik_7_hari` = tepat 7 elemen menaik berakhir hari ini; hari tanpa data tetap muncul dengan `total: 0`. `hari` = `Min, Sen, Sel, Rab, Kam, Jum, Sab`.
- `kategori_teratas` = kategori dengan Σ `subtotal` item terbesar pada **bulan berjalan**; `null` bila tidak ada data bulan itu.
- `terbaru` = seluruh nota **hari ini** saja (urut `id` DESC), tanpa batas jumlah; bisa array kosong.

Error: `401`, `403`, `500`.

### `GET /expenses/yearly`
Role: **Admin, Owner**. Rekap satu tahun penuh (Januari–Desember).

| Query | Tipe | Wajib | Ketentuan |
|---|---|---|---|
| `year` | integer | tidak | 2000–2100, bawaan **tahun berjalan (WITA)** |
| `kategori_id` | string | tidak | Hanya nota yang mengandung kategori ini |

Response `200`:
```json
{
  "status": "success",
  "message": "Rekap tahunan berhasil diambil",
  "data": {
    "periode": { "year": 2026, "dari": "2026-01-01", "sampai": "2026-12-31" },
    "total": 4850000,
    "jumlah_transaksi": 42,
    "rata_rata_per_bulan": 404167,
    "bulanan": [ { "bulan": 1, "total": 0, "jumlah_transaksi": 0 } ],
    "rekap_kategori": [ { "kategori_id": "KAT-001", "kategori": "Bahan Baku", "total": 3100000, "persen": 63.9 } ],
    "pembanding": { "tahun_lalu": 4200000, "selisih": 650000 }
  }
}
```

- `bulanan` = tepat 12 elemen (bulan 1–12); bulan tanpa data tetap muncul dengan `total: 0` dan `jumlah_transaksi: 0`. Jaminan: `total` = Σ `bulanan[].total`.
- `rekap_kategori` memakai alokasi proporsional item seperti `GET /expenses` (Σ bisa sedikit berbeda dari `total` karena pembulatan); `persen` dihitung dari Σ kategori.
- `pembanding.tahun_lalu` = Σ `total_harga` rentang yang sama setahun sebelumnya; `selisih` = `total - tahun_lalu`.
- Tahun tanpa data sama sekali → `200` dengan semua nilai `0`, bukan error.
- Bila `kategori_id` dipakai, nota yang cocok dihitung **penuh** (semua itemnya), konsisten dengan `GET /expenses`.

Error: `400 Validasi gagal` + `errors` (`year` bukan bilangan bulat 2000–2100), `401`, `403`, `500`.

### `GET /expenses/insights`
Role: **Admin, Owner**. Insight satu bulan + prediksi (dipakai widget "Insight" di FE). Bahan untuk menjawab dua pertanyaan bisnis proyek: kategori terbesar dan hari tersibuk.

| Query | Tipe | Wajib | Ketentuan |
|---|---|---|---|
| `bulan` | string | tidak | `YYYY-MM`, bawaan **bulan berjalan (WITA)** |

Response `200`:
```json
{
  "status": "success",
  "message": "Insight pengeluaran berhasil diambil",
  "data": {
    "periode": { "dari": "2026-11-01", "sampai": "2026-11-30", "label": "November 2026", "jumlah_nota": 2 },
    "kategori": [
      { "kategori_id": "KAT-001", "kategori": "Bahan Baku", "total": 1398000, "persen": 58.3 }
    ],
    "kategori_teratas": { "kategori_id": "KAT-001", "kategori": "Bahan Baku", "total": 1398000, "persen": 58.3 },
    "hari": [ { "hari": "Sen", "jumlah_hari": 1, "rata_rata": 468000 } ],
    "hari_termahal": { "hari": "Sen", "jumlah_hari": 1, "rata_rata": 468000 },
    "mingguan": [ { "dari": "2026-11-23", "sampai": "2026-11-29", "total": 2398000 } ],
    "rekomendasi": [
      "Pengeluaran terbesar ada di kategori Bahan Baku (58.3% dari total periode, Rp1.398.000).",
      "Rata-rata pengeluaran tertinggi jatuh pada hari Sel (Rp1.930.000). Siapkan dana kas sejak hari Sen."
    ],
    "prediksi": { "status": "tidak_dikonfigurasi", "pesan": "Layanan prediksi belum dikonfigurasi", "hasil": null }
  }
}
```

- `kategori[].persen` = Σ `subtotal` item kategori ÷ Σ semua kategori × 100, satu desimal.
- `hari[]` hanya berisi hari yang ada transaksinya; `rata_rata` = Σ total harian ÷ `jumlah_hari` (rata-rata per hari kejadian, bukan per tanggal kalender).
- `mingguan[]` = total per minggu **Senin–Minggu**, urut menaik.
- `prediksi.status`: `success` | `failed` | `timeout` | `tidak_dikonfigurasi` (env kosong) | `tidak_ada_data`. `prediksi.hasil` = `{ prediksi_total, satuan, model, metrik }` saat `success`.
- Endpoint **selalu `200`** selama data terbaca; kegagalan layanan DS hanya mengubah `prediksi.status`. `rekomendasi` tetap berisi hasil hitungan dari data sendiri.

Kontrak yang harus disediakan tim DS — `POST {DS_SERVICE_URL}/api/prediksi`:
```json
{ "periode": { "dari": "2026-11-01", "sampai": "2026-11-30" },
  "harian": [ { "tanggal": "2026-11-25", "total": 468000 } ],
  "mingguan": [ { "dari": "2026-11-23", "sampai": "2026-11-29", "total": 2398000 } ],
  "kategori": [ { "kategori_id": "KAT-001", "kategori": "Bahan Baku", "total": 1398000, "persen": 58.3 } ] }
```
Balasan yang dibaca BE: `{ "status": "success", "data": { "prediksi_total": 1234567, "satuan": "Rp", "model": "...", "metrik": { } } }`.

Error: `400` (format `bulan` salah), `401`, `403`, `500`.

### `GET /expenses/export`
Role: **Admin, Owner**. Mengunduh hasil filter yang sama dengan `GET /expenses` (tanpa pagination), maksimal 5000 baris. Query sama dengan `GET /expenses` ditambah:

| Query | Tipe | Batas | Arti |
|---|---|---|---|
| `format` | string | `csv` atau `pdf`, bawaan `csv` | Bentuk berkas |

Response `200` dengan `Content-Disposition: attachment`:

- `format=csv` → `text/csv; charset=utf-8`, pemisah `;`, BOM UTF-8, kolom `ID;Tanggal;Toko;Total;Catatan;Dicatat oleh`, baris terakhir `TOTAL`.
- `format=pdf` → `application/pdf`, laporan satu halaman per 40 baris dengan judul, jumlah transaksi, total, dan nomor halaman.

Error: `400 Tanggal akhir tidak boleh sebelum tanggal awal`, `400 Format harus csv atau pdf`, `401`, `500`.

### `POST /expenses`
Role: **Admin** (Owner → `403`).

Body:

| Field | Tipe | Wajib | Batas |
|---|---|---|---|
| `tanggal` | string | ya | `YYYY-MM-DD`, harus tanggal nyata, **tidak boleh masa depan** (acuan WITA) |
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
| 401 | `Akun Anda nonaktif, silakan hubungi Owner` | Status akun `Nonaktif` |
| 403 | `Anda tidak memiliki akses ke fitur ini` | Role Owner |
| 500 | `Terjadi kesalahan pada server` | — |

Field yang tidak dikenal **dibuang diam-diam** (`stripUnknown`), tidak menghasilkan error. Perhitungan `subtotal` dan `total` dilakukan server: `subtotal = round(harga_satuan × jumlah)`, `total = Σ subtotal`. Klien **tidak boleh** mengirim `subtotal`/`total`.

### `POST /expenses/upload` dan `POST /expenses/scan`
Role: **Admin** (Owner → `403`, dicek **sebelum** file dibaca).
Content-Type: `multipart/form-data`.

Dua endpoint dengan validasi file sama, **perilaku setelah file tersimpan berbeda**:
- `POST /expenses/upload` — unggah murni untuk lampiran input manual. Tidak memanggil AI.
- `POST /expenses/scan` — menyimpan foto **lalu** memanggil FastAPI Gen AI (`/api/scan-nota`) untuk OCR + klasifikasi kategori, dan mencatat hasilnya ke `ai_logs`.

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `receipt` | file | ya (utama) | tepat 1 file, JPG atau PNG, maks `MAX_UPLOAD_MB` (bawaan **10 MB**) |
| `foto` | file | ya (nama lama) | sama seperti `receipt`; tetap diterima agar klien lama tidak rusak |

Kirim **salah satu** field saja. Dua file (satu di `receipt`, satu di `foto`) → `400`. Nama field lain → `400`.

Tipe file ditentukan dari **isi file (magic bytes)**, bukan ekstensi atau `Content-Type` dari klien. Teks yang dinamai `.jpg` atau PDF yang dinamai `.jpg` ditolak.

Contoh: `curl -F "receipt=@nota.jpg" -H "Authorization: Bearer <token>" http://localhost:3000/api/v1/expenses/upload`

Response `200`:
```json
{
  "status": "success",
  "message": "Foto nota berhasil diunggah",
  "data": {
    "lampiran": "nota-20261129-1a2b3c4d.jpg",
    "tipe": "image/jpeg",
    "ukuran_byte": 185
  }
}
```
Nama file dibuat server (`nota-YYYYMMDD-<8 hex>.<jpg|png>`, tanggal WITA) dan disimpan di folder `uploads/` (atau `UPLOAD_DIR`). Nama dari klien tidak pernah dipakai.

#### Respons `POST /expenses/scan` (ada tambahan `hasil_ai`)

```json
{
  "status": "success",
  "message": "Nota berhasil dibaca",
  "data": {
    "lampiran": "nota-20261201-439a25f0.jpg",
    "tipe": "image/jpeg",
    "ukuran_byte": 185,
    "hasil_ai": {
      "status": "success",
      "nama_toko": "TOKO BERKAH",
      "tanggal_nota": "2026-09-15",
      "subtotal": 41500,
      "total_nominal": 41500,
      "kategori_rekomendasi": "Bahan Baku",
      "items": [
        { "nama_barang": "Terigu Cakra", "jumlah": 2, "harga_satuan": 12000, "total_harga": 24000, "kategori": "Bahan Baku" }
      ]
    }
  }
}
```

Kalau AI gagal, respons **tetap `200`** dan foto tetap tersimpan — Admin lanjut isi manual:

```json
{
  "status": "success",
  "message": "Foto tersimpan, nota gagal dibaca otomatis. Silakan isi manual.",
  "data": {
    "lampiran": "nota-20261201-94665ae9.png",
    "tipe": "image/png",
    "ukuran_byte": 70,
    "hasil_ai": { "status": "failed", "pesan": "Layanan AI tidak dapat dihubungi, silakan isi manual" }
  }
}
```

`hasil_ai.status` hanya tiga nilai: `success`, `failed`, `timeout`. Field `items[].kategori` memakai nama kategori (`Bahan Baku`, `Kemasan`, `Operasional`, `Lainnya`) — FE menerjemahkan ke `kategori_id` lewat `GET /categories`.

Batas ukuran berbeda: BE menerima sampai 10 MB, tetapi **FastAPI menolak > 5 MB**. Foto 5–10 MB tersimpan lalu `hasil_ai.status = "failed"` dengan pesan batas 5 MB.

Setiap panggilan `/scan` menulis satu baris `ai_logs` (berhasil maupun gagal). Gagal menulis log tidak membatalkan respons.

Error:
| Kode | Pesan |
|---|---|
| 400 | `Foto nota wajib diunggah (field: receipt)` — tidak ada file |
| 400 | `File harus berupa gambar JPG atau PNG` — isi bukan JPG/PNG |
| 400 | `Hanya boleh mengunggah satu foto pada field foto` — lebih dari 1 file atau nama field salah |
| 413 | `Ukuran foto melebihi batas 10 MB` (angka mengikuti `MAX_UPLOAD_MB`) |
| 401 | masalah token |
| 403 | role Owner |

### `POST /expenses/klasifikasi`

Role: **Admin**. Body JSON.

| Field | Tipe | Ketentuan |
|---|---|---|
| `teks_barang` | string | wajib, 1–200 karakter |

```json
{ "status": "success", "message": "Kategori berhasil diprediksi", "data": { "kategori_prediksi": "Kemasan" } }
```

| Kode | Pesan |
|---|---|
| 400 | `Validasi gagal` + `errors[0].field = "teks_barang"` |
| 502 | `Layanan AI tidak dapat dihubungi, silakan isi manual` |
| 503 | `Layanan AI tidak merespons, silakan isi manual` |

Catatan: file hasil unggahan **belum tercatat di database**. Alur yang dipakai frontend: unggah lewat `/upload`, lalu kirim nama file yang dikembalikan sebagai `lampiran` pada `POST`/`PUT /expenses`. File yang diunggah tetapi tidak pernah dipakai di pengeluaran akan menumpuk.

Penyimpanan lampiran mengikuti konfigurasi: bila `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` diisi, berkas masuk bucket `STORAGE_BUCKET_NAME` (bawaan `gambar_nota`) lewat `src/services/storage.service.js`, dan pembacaan/penghapusan juga ke bucket. Bila dua variabel itu kosong, berkas disimpan di folder `UPLOAD_DIR` (bawaan `uploads/`) seperti semula.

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
    "lampiran_info": { "nama": "nota-20261124-1a2b3c4d.jpg", "ukuran_byte": 1234567, "format": "JPG" },
    "catatan": "belanja mingguan",
    "dibuat_oleh": { "id": "USR-001", "nama": "Tina" },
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
`dibuat_oleh` berupa objek `{ id, nama }`. `lampiran_info` bernilai `null` bila `lampiran` kosong, namanya tidak lolos pola `^[A-Za-z0-9._-]{1,200}$`, atau filenya tidak ada di `UPLOAD_DIR`; `format` diambil dari ekstensi (`JPG` atau `PNG`).

Error: `401`, `403`, `404 Pengeluaran tidak ditemukan`, `500`.

### `GET /expenses/:id/lampiran`
Role: **Admin, Owner**. Mengirim isi file lampiran nota.

| Query | Arti |
|---|---|
| `unduh` | `1` → `Content-Disposition: attachment`; selain itu `inline` |

Response `200`: isi file, `Content-Type` `image/jpeg` atau `image/png` sesuai ekstensi, header `X-Content-Type-Options: nosniff`.

Path di-resolve lalu dipastikan tetap di dalam `UPLOAD_DIR` (cegah path traversal). Nota tanpa lampiran, nama tidak aman, atau file hilang → `404 Lampiran tidak ditemukan`.

Karena otorisasi memakai header `Authorization: Bearer`, frontend **tidak bisa** memakai `<img src>` langsung; muat lewat `fetch` lalu jadikan blob URL.

### `PUT /expenses/:id`
Role: **Admin**. Body **identik** dengan `POST /expenses` (semua item lama dihapus lalu diganti item baru; ID item/produk baru dibuat server).

Response `200` dengan `message: "Pengeluaran berhasil diubah"` dan `data` berbentuk detail.

Bila `lampiran` **diganti atau dikosongkan**, file lama dibersihkan setelah `COMMIT` dengan syarat yang sama seperti `DELETE` (pola nama aman, path di dalam `UPLOAD_DIR`, dan tidak dipakai nota lain). Bila `lampiran` dikirim sama persis, file tidak disentuh.

Error: sama seperti `POST /expenses`, ditambah `404 Pengeluaran tidak ditemukan`.

### `DELETE /expenses/:id`
Role: **Admin**.

Response `200`:
```json
{ "status": "success", "message": "Pengeluaran berhasil dihapus", "data": null }
```
Detail dan produk terkait ikut terhapus. Bila `lampiran` terisi, file fotonya di `uploads/` ikut dihapus dengan syarat:
1. penghapusan dilakukan **setelah `COMMIT`** (kegagalan hapus file tidak membatalkan hapus nota, dan tidak menghasilkan `500`);
2. nama lolos pola `^[A-Za-z0-9._-]{1,200}$` dan path hasil resolve tetap berada di dalam `UPLOAD_DIR`;
3. **tidak ada baris `pengeluaran` lain** yang memakai nama file yang sama. Karena validasi `lampiran` tidak memeriksa kepemilikan, dua nota boleh menunjuk satu file; file baru dihapus saat nota terakhir yang memakainya dihapus.

File yang sudah tidak ada di disk diabaikan (tidak error).

Error: `401`, `403`, `404 Pengeluaran tidak ditemukan`, `500`.

---

## 6. Profil dan Pengguna

### `GET /profile`
Role: **Admin, Owner**. Profil milik token yang dipakai.

Response `200`:
```json
{ "status": "success", "message": "Profil berhasil diambil",
  "data": { "id": "USR-001", "nama": "Tina", "email": "admin@lapislabu.test", "role": "Admin", "status": "Aktif" } }
```
Error: `401`, `404 Pengguna tidak ditemukan` (akun sudah dihapus tapi token masih berlaku), `403` untuk role di luar Admin/Owner, `500`.

### `PUT /profile`
Role: **Admin, Owner**. Hanya `nama` yang bisa diubah.

| Field | Tipe | Wajib | Batas |
|---|---|---|---|
| `nama` | string | ya | di-trim, 1–100 karakter |

Field lain (termasuk `role`, `id`, `email`, `status`) **diabaikan** — mengirim `role` tidak mengubah role dan tidak menghasilkan error. Response `200` berisi `id, nama, email, role, status` terbaru, `message: "Profil berhasil diubah"`.

Error: `400 Validasi gagal` + `errors` (mis. `nama` kosong), `401`, `404`, `500`.

### `PUT /profile/password`
Role: **Admin, Owner**.

| Field | Tipe | Wajib | Batas |
|---|---|---|---|
| `password_lama` | string | ya | maks 100 |
| `password_baru` | string | ya | 10–100 karakter, wajib memuat huruf dan angka, **tidak boleh sama** dengan `password_lama` |

Response `200`: `{ "status": "success", "message": "Password berhasil diubah", "data": null }`

Error:
| Kode | Pesan | Sebab |
|---|---|---|
| 400 | `Validasi gagal` + `errors` | `password_baru` < 8 atau > 16 karakter, tanpa huruf/angka, sama dengan lama, atau field kosong |
| 400 | `Password lama salah` | `password_lama` tidak cocok |
| 401 | masalah token | |
| 404 | `Pengguna tidak ditemukan` | |
| 500 | `Terjadi kesalahan pada server` | |

Setelah ganti password, **token lama tetap berlaku** sampai kedaluwarsa (tidak ada daftar token yang dicabut). Front-End sebaiknya meminta user login ulang.

### `GET /users`
Role: **Owner** (Admin → `403`). Daftar user, urut `id`.

| Query | Tipe | Batas | Arti |
|---|---|---|---|
| `q` | string | maks 100 | Cari di `nama` **dan** `email` (ILIKE, karakter `%`, `_`, `\` di-escape) |
| `role` | string | `Admin` / `Owner` | Filter role (nilai lain → `400`) |
| `status` | string | `Aktif` / `Nonaktif` | Filter status (nilai lain → `400`) |

Semua filter bisa digabung (AND).

Response `200`:
```json
{
  "status": "success",
  "message": "Daftar pengguna berhasil diambil",
  "data": [
    { "id": "USR-001", "nama": "Tina", "email": "admin@lapislabu.test", "role": "Admin", "status": "Aktif" },
    { "id": "USR-002", "nama": "Owner Lapis Labu", "email": "owner@lapislabu.test", "role": "Owner", "status": "Aktif" }
  ],
  "total_pengguna": 2
}
```
`total_pengguna` = jumlah **seluruh** pengguna tanpa filter (untuk teks "X dari Y pengguna" di frontend). Tidak ada paginasi. Field `password` **tidak pernah** dikirim di response mana pun.

### `GET /users/:id`
Role: **Owner**. Response `200` berisi satu objek `{ id, nama, email, role, status }`, `message: "Pengguna berhasil diambil"`. Error: `404 Pengguna tidak ditemukan`.

### `POST /users`
Role: **Owner**.

| Field | Tipe | Wajib | Batas |
|---|---|---|---|
| `nama` | string | ya | di-trim, 1–100 |
| `email` | string | ya | di-trim, dihuruf-kecilkan, format email, maks 100, **unik** |
| `password` | string | ya | 8–16, wajib memuat huruf dan angka |
| `role` | string | ya | `Admin` atau `Owner` (peka huruf besar/kecil) |
| `status` | string | tidak | `Aktif` atau `Nonaktif`, **bawaan `Aktif`** |

Contoh:
```json
{ "nama": "Budi", "email": "budi@lapislabu.test", "password": "<password>", "role": "Admin" }
```

Response `201`:
```json
{ "status": "success", "message": "Pengguna berhasil ditambahkan",
  "data": { "id": "USR-003", "nama": "Budi", "email": "budi@lapislabu.test", "role": "Admin", "status": "Aktif" } }
```
ID dibuat server (`MAX+1`). **Jangan** memakai ID dari hitungan klien.

Error: `400 Validasi gagal` + `errors` (mis. `nama` kosong, `email` tidak valid → `Format email tidak valid`, `role: "Manager"` → `Role harus Admin atau Owner`, password 5 karakter), `401`, `403`, `409 Email sudah digunakan`, `500`.

### `PUT /users/:id`
Role: **Owner**.

| Field | Tipe | Wajib | Batas |
|---|---|---|---|
| `nama` | string | ya | di-trim, 1–100 |
| `email` | string | ya | format email, maks 100, unik (bentrok dengan akun lain → `409`) |
| `role` | string | ya | `Admin` / `Owner` |
| `status` | string | ya | `Aktif` / `Nonaktif` |
| `password` | string | tidak | 8–16, wajib memuat huruf dan angka; bila diisi, password diganti (di-hash bcrypt). Kosong/`null` = tidak diubah |

Aturan bisnis (berlaku bila `:id` = akun pemilik token):
- Tidak boleh mengubah role sendiri → `400 Anda tidak dapat mengubah role akun sendiri`
- Tidak boleh menonaktifkan diri sendiri → `400 Anda tidak dapat menonaktifkan akun sendiri`
- Mengubah nama/email sendiri boleh, asalkan `role` dan `status` yang dikirim sama dengan nilai sekarang.

Response `200`: `{ id, nama, email, role, status }` terbaru, `message: "Pengguna berhasil diubah"`.
Error: `400` (validasi atau aturan akun sendiri), `401`, `403`, `404 Pengguna tidak ditemukan`, `409 Email sudah digunakan`, `500`.

### `PUT /users/:id/password`
Role: **Owner**. Reset password user lain tanpa perlu password lama.

| Field | Tipe | Wajib | Batas |
|---|---|---|---|
| `password_baru` | string | ya | 8–16, wajib memuat huruf dan angka |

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
| 409 | `Akun tidak dapat dihapus karena sudah memiliki riwayat data. Nonaktifkan akun ini sebagai gantinya.` | Masih dirujuk tabel `pengeluaran` atau `ai_logs` (`ON DELETE RESTRICT`) |
| 500 | `Terjadi kesalahan pada server` | |

### Token dan status akun

Middleware `authenticate` memverifikasi JWT **lalu** membaca ulang akun di database (`SELECT id, role, status FROM "user" WHERE id = $1`). Akibatnya:

- Token milik user yang **sudah dihapus** → `401 Akun tidak valid, silakan login ulang` di semua endpoint.
- Token milik user yang **dinonaktifkan** → `401 Akun Anda nonaktif, silakan hubungi Owner`.
- **Role diambil dari database**, bukan dari isi token. Owner yang diturunkan menjadi Admin langsung kehilangan akses endpoint khusus Owner (`403`) tanpa perlu menunggu token kedaluwarsa.

Konsekuensi untuk FE: request apa pun dari sesi lama bisa gagal `401`, jadi FE harus mengarahkan pengguna ke halaman login. Biaya satu query tambahan per request ber-token.

## 7. Notifikasi (khusus Admin)

Notifikasi **dihitung saat request** dari data `pengeluaran`; tidak ada tabel notifikasi dan tidak ada job terjadwal. `type` mengikuti FE: `reminder`, `receipt`, `summary`.

**Cakupan data:** semua hitungan dan status baca dibatasi pada nota **milik pengguna yang login** (`id_user`), bukan seluruh pengguna. Dua Admin tidak saling melihat notifikasi satu sama lain.

**Role:** hanya `Admin`; `Owner` mendapat `403` pada ketiga endpoint — disengaja, karena notifikasi mengikuti orang yang mencatat pengeluaran.

### `GET /notifications`

| Aspek | Ketentuan |
|---|---|
| Akses | `Admin` (`Owner` → `403`) |
| Query | tidak ada |
| Isi | `{ items: [...], reminderEnabled }` |

Item yang mungkin muncul (urut tetap seperti di bawah):

| `type` | Muncul bila | `id` |
|---|---|---|
| `reminder` | pengingat aktif **dan** jam WITA ≥ 20.00 **dan** belum ada pengeluaran bertanggal hari ini | `NTF-PENGINGAT-YYYY-MM-DD` |
| `receipt` | ada pengeluaran hari ini dengan `lampiran` kosong | `NTF-STRUK-YYYY-MM-DD` |
| `summary` | ada pengeluaran bertanggal kemarin | `NTF-REKAP-YYYY-MM-DD` |

Bentuk item:

```json
{
  "id": "NTF-STRUK-2026-11-30",
  "type": "receipt",
  "title": "Lengkapi Bukti Nota",
  "message": "Masih ada 1 pengeluaran hari ini tanpa foto nota.",
  "timeLabel": "Hari ini",
  "read": false
}
```

### `PATCH /notifications/read`

Menandai **semua** item yang sedang tampil sebagai sudah dibaca.

```json
{ "status": "success", "message": "Semua notifikasi ditandai sudah dibaca", "data": { "dibaca": 2 } }
```

### `PATCH /notifications/settings`

| Field | Tipe | Ketentuan |
|---|---|---|
| `reminderEnabled` | boolean | wajib; `false` mematikan item `reminder` |

```json
{ "status": "success", "message": "Pengaturan pengingat disimpan", "data": { "reminderEnabled": false } }
```

Body tidak valid → `400 Validasi gagal` dengan `errors[].field = "reminderEnabled"`.

**Ambang jam pengingat:** env `NOTIF_JAM_PENGINGAT` (bilangan bulat 0–23, bawaan `20` WITA; kosong atau tidak valid = `20`). Isi `0` untuk menguji item `reminder` kapan saja. Teks dan `timeLabel` pengingat tidak berubah walau ambangnya diubah.

**Batasan yang disepakati:** status `read` dan `reminderEnabled` disimpan di memori proses. Server restart = semua notifikasi kembali belum dibaca dan pengingat kembali aktif. Belum ada push notification sungguhan maupun penjadwal harian.

---

## 8. Belum tersedia

Jangan dipakai / jangan diandalkan dulu. Request ke path ini akan dijawab `404 Endpoint tidak ditemukan`.

| Fitur | Status |
|---|---|
| Integrasi FastAPI Data Science (prediksi/rekomendasi) | belum ada |
| Push notification sungguhan + penjadwal harian | belum ada (notifikasi dihitung saat request) |
| Pencatatan `ai_logs` untuk `/expenses/klasifikasi` | belum (baru `/scan` yang dicatat) |
| Ekspor PDF | belum ada |
| Deploy / HTTPS | belum ada |
| Kolom `sumber_barang` / `source` / `supplierType` | belum ada di skema; field dikirim FE akan dibuang diam-diam (`stripUnknown`) |

Yang **sudah** ada: rekap & ringkasan (`GET /expenses/summary`), `search`, filter `dari/sampai/tahun/bulan/minggu/hari/kategori_id` pada `GET /expenses`, notifikasi Admin (`/notifications`), serta integrasi Gen AI (`/expenses/scan`, `/expenses/klasifikasi`) dengan riwayat `ai_logs`.

---

## 9. Catatan desain

### 9.1 Kategori read-only (penyimpangan sadar dari tugas CRUD kategori)
Tabel `kategori_barang` dikunci oleh skema database:

- `CHECK (nama_kategori IN ('Bahan Baku','Kemasan','Operasional','Lainnya'))` — nama di luar 4 nilai itu selalu ditolak DB (error `23514`).
- `UNIQUE (nama_kategori)` — menambah nama yang sudah ada ditolak (`23505`).
- `PRIMARY KEY (id)` — ID `KAT-001..KAT-004` sudah terpakai.
- `produk.id_kategori → kategori_barang.id` dengan `ON DELETE RESTRICT` — kategori yang dipakai produk tidak bisa dihapus (`23503`).

Karena itu POST/PUT/DELETE kategori tidak dibuat: endpoint-nya hanya akan menjadi pembungkus error DB. Kategori tetap 4 dan dikelola lewat seed/migrasi. Konsekuensi untuk FE: **jangan** menyediakan UI tambah/ubah/hapus kategori.

### 9.2 ID dibuat server dengan pola `MAX+1`
Semua ID baru (`LLP-###`, `USR-###`, `PRD-###`, `DTL-####`) dihitung server sebagai `MAX(nomor) + 1` di dalam transaksi, dilindungi `pg_advisory_xact_lock(7001)`. Klien **tidak boleh** mengirim atau menebak ID; selalu baca ID dari response.

### 9.3 Tidak ada kolom `username`
Tabel `user` berisi `id, nama, email, status, password, role`. Login memakai **`email`** (unik, tidak peka huruf besar/kecil). Tidak ada kolom `username` dan tidak ada endpoint registrasi mandiri — akun hanya dibuat Owner lewat `POST /users`. Project plan yang menyebut validasi "username/email sudah dipakai" terpenuhi untuk `email` (409), tetapi `username` memang tidak ada di skema.

### 9.4 Password tidak pernah keluar dari API
Response tidak pernah memuat field `password`. Password disimpan sebagai hash bcrypt (`$2b$10$…`, panjang 60) dan hanya dibandingkan lewat `bcrypt.compare`.

### 9.5 Foto unggahan belum terhubung ke pengeluaran
`POST /expenses/upload` dan `POST /expenses/scan` menulis file ke disk dan mengembalikan namanya, tetapi tidak menyimpan baris DB — penghubungan dilakukan klien dengan mengirim `lampiran` saat `POST`/`PUT /expenses`. `DELETE /expenses/:id` ikut menghapus file lampirannya. Yang masih bisa menumpuk hanya file hasil unggahan yang tidak pernah dipakai di pengeluaran.

### 9.6 CORS
`CORS_ORIGIN` berisi daftar origin dipisah koma (mis. `http://localhost:5173,https://lapislabu.example`). Kosong/tidak diisi = semua origin diizinkan (perilaku pengembangan). Bila terisi, hanya origin terdaftar yang mendapat izin, dengan method `GET, POST, PUT, DELETE, OPTIONS` dan header `Authorization, Content-Type`.

### 9.7 Hal yang perlu disepakati dengan tim lain
1. ~~Apakah `GET /categories/:id` perlu diseragamkan~~ — **sudah diputuskan**: memakai `nama`, sama dengan `GET /categories`.
2. ~~Apakah token user terhapus harus langsung ditolak~~ — **sudah diputuskan**: ditolak `401` di semua endpoint.
3. ~~Apakah `harga_satuan = 0` harus ditolak~~ — **sudah diputuskan**: ditolak (`min(1)`), sesuai Rencana Pengujian project plan ("nominal kosong, nol, negatif, atau berisi huruf" harus ditolak).
