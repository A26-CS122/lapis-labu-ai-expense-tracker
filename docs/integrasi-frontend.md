# Integrasi Front-End ↔ Back-End — Lapis Labu

**Untuk:** Zahra (Front-End). **Versi:** 0.3, 30 Nov 2026.
**Base URL lokal:** `http://localhost:3000/api/v1`

Back-End **tetap memakai nama field Indonesia + `snake_case`**. Penerjemahan ke nama Inggris/camelCase dilakukan di bagian `real` tiap service frontend.

**Status verifikasi:** seluruh kolom "FE" di dokumen ini sudah dicocokkan dengan kode frontend (`deploy/frontend/src` dari paket Khai, salinan `feature/frontend`). Setiap baris memuat `file:baris`. Nama yang tidak ditemukan dipindahkan ke bagian 8.

> **Temuan penting:** bagian `real` pada `services/expenseService.js` dan `services/userService.js` **masih mengembalikan respons mentah BE**, sedangkan halaman membaca nama FE. Penerjemahan belum ada — halaman akan mendapat `undefined` bila `VITE_USE_MOCK=false`. Rincian di bagian 9.

---

## 0. Yang berubah sejak versi sebelumnya

| Hal | Sebelum | Sekarang |
|---|---|---|
| Body login | `{ id_user, password }` | `{ email, password }` |
| Objek pengguna | `{ id, nama, role }` | `{ id, nama, email, role, status }` |
| Unggah foto | field `foto` | field `receipt` (utama). `foto` masih diterima |
| Batas foto | 5 MB | **10 MB** |
| `dibuat_oleh` di detail | `"USR-001"` (string) | `{ id, nama }` |
| `GET /categories/:id` | `nama_kategori` | `nama` |
| Zona waktu | WIB | **WITA (UTC+8)** |

---

## 1. Login

**Request FE → BE**

| FE | BE | Di kode FE |
|---|---|---|
| `email` | `email` | `services/authService.js:25` |
| `password` | `password` | `services/authService.js:25` |

**Response BE → FE**

| FE | BE | Di kode FE | Catatan |
|---|---|---|---|
| `token` | `data.token` | `services/authService.js:28` | simpan apa adanya |
| `user.id` | `data.user.id` | `mocks/db.js:168` (`publicUser`) | `USR-001` |
| `user.name` | `data.user.nama` | `pages/ProfilePage.jsx:35,38`; `components/layout/Sidebar.jsx:13,119` | **perlu penerjemahan `nama` → `name`** |
| `user.email` | `data.user.email` | `pages/ProfilePage.jsx:48` | sama |
| `user.role` | `data.user.role` | `services/authService.js:27` | sudah diterjemahkan ke huruf kecil di `real` |
| `user.status` | `data.user.status` | `services/authService.js:14` (mock); `pages/UsersPage.jsx:116` | huruf kecil di FE (`'aktif'`) |

Kode error yang perlu ditangani:

| Kode | Arti di UI |
|---|---|
| `400` | tampilkan `errors[]` per field |
| `401` | "Email atau kata sandi salah" |
| `403` | "Akun nonaktif, hubungi Owner" |

**Penting:** setiap respons `401` selain dari URL login harus memicu logout + redirect ke halaman login — sudah ada di `lib/axios.js:20-25`.

---

## 2. Daftar Pengeluaran (`GET /expenses`)

**Query FE → BE**

| FE | BE | Di kode FE | Catatan |
|---|---|---|---|
| `from` | `dari` | `pages/ReportsPage.jsx:41` | `YYYY-MM-DD` |
| `to` | `sampai` | `pages/ReportsPage.jsx:41` | `YYYY-MM-DD` |
| `q` | `search` | `pages/ReportsPage.jsx:41` | cocok di nama toko, id nota, catatan, nama barang |
| `category` (nama) | `kategori_id` | `pages/ReportsPage.jsx:41`; `constants/categories.js:1` | FE mengirim **nama** (`'Bahan baku'`); terjemahkan ke `id` lewat `GET /categories` |
| `pageSize` | `limit` | `pages/ReportsPage.jsx:41` | maks 100 |
| `page` | `page` | `pages/ReportsPage.jsx:41` | mulai 1 |

**Response BE → FE**

| FE | BE | Di kode FE |
|---|---|---|
| `items` | `data` | `pages/ReportsPage.jsx:131,135` |
| `total` | `pagination.total_data` | `pages/ReportsPage.jsx:123,182` |
| `totalPages` | `pagination.total_page` | `pages/ReportsPage.jsx:181` |
| `pageSize` | `pagination.limit` | `pages/ReportsPage.jsx:183` |
| `totalAmount` | `ringkasan.total` | `pages/ReportsPage.jsx:122,202` |
| `byCategory[{ category, amount }]` | `rekap_kategori[{ kategori, total }]` | `pages/ReportsPage.jsx:189,193,202` |

**Per baris** (dibaca `pages/ReportsPage.jsx:135-151`)

| FE | BE | Di kode FE |
|---|---|---|
| `date` | `tanggal` | `pages/ReportsPage.jsx:143` |
| `merchant` | `nama_toko` | `pages/ReportsPage.jsx:143` |
| `amount` | `total` | `pages/ReportsPage.jsx:145` |
| `createdBy` | `dibuat_oleh.nama` | `pages/ReportsPage.jsx:151` |
| `category` | `kategori` (array nama) | `pages/ReportsPage.jsx:139` |

`ringkasan` dan `rekap_kategori` dihitung atas **seluruh hasil filter**, bukan hanya halaman yang tampil. Jangan menghitung ulang di FE dari `items`.

---

## 3. Detail Pengeluaran (`GET /expenses/:id`)

Dibaca `pages/ExpenseDetailPage.jsx:62-90`.

| FE | BE | Di kode FE |
|---|---|---|
| `date` | `tanggal` | `pages/ExpenseDetailPage.jsx:65` |
| `merchant` | `nama_toko` | `pages/ExpenseDetailPage.jsx:66` |
| `note` | `catatan` | `pages/ExpenseDetailPage.jsx:67` |
| `amount` | `total` | `pages/ExpenseDetailPage.jsx:63` |
| `createdBy` | `dibuat_oleh.nama` | `pages/ExpenseDetailPage.jsx:68` |
| `source` | **tidak ada di BE** | `pages/ExpenseDetailPage.jsx:68` — lihat bagian 8 |
| `category` | **tidak ada di level atas**; BE hanya memberi `items[].kategori` | `pages/ExpenseDetailPage.jsx:67` — turunkan dari item dengan subtotal terbesar (`summarizeItems`, `mocks/db.js:25`) |
| `receipt` | **objek turunan**: `{ name: lampiran_info.nama, size: lampiran_info.ukuran_byte }` | `pages/ExpenseDetailPage.jsx:73,77,78` |
| `items[].name` | `items[].nama_barang` | `mocks/db.js:109` |
| `items[].unitPrice` | `items[].harga_satuan` | `mocks/db.js:15` |
| `items[].quantity` | `items[].jumlah` | `mocks/db.js:14` |
| `items[].subtotal` | `items[].subtotal` | `mocks/db.js:16` |
| `items[].category` | `items[].kategori` | `mocks/db.js:17` |

**Bentuk lampiran yang benar:** FE memakai `receipt = { name, size }` (`components/expense/ExpenseForm.jsx:49`; `pages/ExpenseDetailPage.jsx:77-79`). Terjemahkan dari BE:

```js
receipt: data.lampiran_info
  ? { name: data.lampiran_info.nama, size: data.lampiran_info.ukuran_byte }
  : null,
```

**Menampilkan foto nota:** endpoint `GET /expenses/:id/lampiran` memakai header `Authorization: Bearer`, jadi `<img src>` langsung **tidak bisa**. Muat lewat `fetch`, lalu:

```js
const res = await fetch(`${BASE}/expenses/${id}/lampiran`, {
  headers: { Authorization: `Bearer ${token}` },
});
const blobUrl = URL.createObjectURL(await res.blob());
```

Tambahkan `?unduh=1` bila ingin memaksa unduh. Jangan lupa `URL.revokeObjectURL(blobUrl)` saat komponen dilepas (pola sudah ada di `pages/ScanNotaPage.jsx:27-32`).

---

## 4. Simpan / Ubah Pengeluaran (`POST` / `PUT /expenses`)

Payload dari `components/expense/ExpenseForm.jsx:54` → `{ date, merchant, category, amount, note }` + `receipt`; dikirim oleh `pages/ManualInputPage.jsx:15` dan `pages/EditExpensePage.jsx:20`.

| FE | BE | Di kode FE |
|---|---|---|
| `date` | `tanggal` | `components/expense/ExpenseForm.jsx:21` |
| `merchant` | `nama_toko` | `components/expense/ExpenseForm.jsx:21` |
| `note` | `catatan` | `components/expense/ExpenseForm.jsx:22` |
| `receipt` (file terpilih) | unggah ke `/expenses/upload`, lalu kirim `lampiran` = `data.lampiran` | `components/expense/ExpenseForm.jsx:49` |
| `items[].name` | `items[].nama_barang` | `mocks/db.js:109` |
| `items[].unitPrice` | `items[].harga_satuan` | `mocks/db.js:15` |
| `items[].quantity` | `items[].jumlah` | `mocks/db.js:14` |
| `items[].category` (nama) | `items[].kategori_id` | `constants/categories.js:1` |

Catatan penting untuk `real`:
- `amount`, `total`, `subtotal` **tidak dikirim** — dihitung server.
- `items` **wajib minimal 1** di BE, tetapi `ExpenseForm` saat ini **tidak mengumpulkan item** (hanya `amount` tunggal). Celah nyata: lihat bagian 9.
- `source` dan `supplierType` **belum didukung** BE: field dibuang diam-diam oleh validasi (tidak error), jadi jangan diandalkan tersimpan.

**Alur unggah foto:** `POST /expenses/upload` (multipart, field `receipt`) → ambil `data.lampiran` → kirim sebagai `lampiran` di `POST`/`PUT /expenses`. Batas 10 MB, hanya JPG/PNG (diperiksa dari isi file).

---

## 4a. Hasil pindai nota (`POST /expenses/scan`) — ada penerjemahan

Dipakai `services/scanService.js:24-33` → `pages/ScanNotaPage.jsx` → `pages/ManualInputPage.jsx:19` (`aiFields=['date','merchant','items','total']`).

Respons sekarang: `{ lampiran, tipe, ukuran_byte, hasil_ai }`. Kalau AI gagal, `hasil_ai = { status: 'failed'|'timeout', pesan }` dan foto tetap tersimpan — FE cukup tampilkan `pesan` lalu lanjut form manual.

| FE | BE (`hasil_ai`) | Catatan |
|---|---|---|
| `date` | `tanggal_nota` | `YYYY-MM-DD`; bisa string kosong kalau tidak terbaca → pakai `todayISO()` |
| `merchant` | `nama_toko` | bisa `"Tidak Terbaca"` |
| `amount` | `total_nominal` | bisa `0` → hitung dari `items[].total_harga` |
| `category` | `kategori_rekomendasi` | nama kategori, bukan `kategori_id` |
| `items[].name` | `items[].nama_barang` | |
| `items[].quantity` | `items[].jumlah` | |
| `items[].unitPrice` | `items[].harga_satuan` | |
| `items[].category` | `items[].kategori` | |
| `receipt.name` | `lampiran` | |
| `receipt.size` | `ukuran_byte` | |

Prediksi kategori untuk item yang diketik manual: `POST /expenses/klasifikasi` body `{ teks_barang }` → `{ kategori_prediksi }`. Jangan panggil FastAPI langsung dari FE.

## 5. Ringkasan Beranda (`GET /expenses/summary`)

Dibaca `pages/DashboardPage.jsx:43-102`.

| FE | BE | Di kode FE |
|---|---|---|
| `monthLabel` | `data.periode.bulan_label` | `pages/DashboardPage.jsx:54` |
| `todayTotal` | `data.total.hari_ini` | `pages/DashboardPage.jsx:64` |
| `weekTotal` | `data.total.minggu_ini` | `pages/DashboardPage.jsx:68` |
| `monthTotal` | `data.total.bulan_ini` | `pages/DashboardPage.jsx:57` |
| `last7[{ date, label, amount }]` | `data.grafik_7_hari[{ tanggal, hari, total }]` | `pages/DashboardPage.jsx:11,77` |
| `topCategory{ category, amount }` | `data.kategori_teratas{ kategori, total }` (bisa `null`) | `pages/DashboardPage.jsx:43,44` |
| `recent` | `data.terbaru` | `pages/DashboardPage.jsx:98,102` |

`grafik_7_hari` selalu 7 elemen, hari tanpa data bernilai `0`. Teks rekomendasi tetap dibuat FE dari `topCategory` (`pages/DashboardPage.jsx:43-44`).

---

## 5a. Notifikasi (`GET /notifications`) — sudah cocok, tanpa penerjemahan

Dibaca `context/NotificationContext.jsx:17` dan `pages/NotificationsPage.jsx:93-110`.

| FE | BE | Catatan |
|---|---|---|
| `data.items[]` | `data.items[]` | bentuk sudah sama |
| `item.id`, `item.type`, `item.title`, `item.message`, `item.timeLabel`, `item.read` | sama | `type` = `reminder` / `receipt` / `summary` |
| `data.reminderEnabled` | `data.reminderEnabled` | boolean |
| `PATCH /notifications/read` | ada | menandai semua item yang tampil |
| `PATCH /notifications/settings` body `{ reminderEnabled }` | ada | wajib boolean |

Satu-satunya bagian `real` di FE yang **tidak** perlu penerjemahan. Tidak ada tabel notifikasi: isinya dihitung dari `pengeluaran` saat request.

---

## 6. Pengguna (`/users`, hanya Owner)

| FE | BE | Di kode FE |
|---|---|---|
| `items` | `data` | `pages/UsersPage.jsx:78,85` |
| `total` | `total_pengguna` (jumlah SELURUH pengguna, tanpa filter) | `pages/UsersPage.jsx:127` |
| `name` | `nama` | `pages/UsersPage.jsx:90,95`; `mocks/db.js:168` |
| `email` | `email` | `pages/UsersPage.jsx:96` |
| `role` (huruf kecil) | `role` (`'Admin'`/`'Owner'`) | `pages/UsersPage.jsx:113,114` |
| `status` (huruf kecil) | `status` (`'Aktif'`/`'Nonaktif'`) | `pages/UsersPage.jsx:116,117` |

Filter `q`, `role`, `status` dikirim dari `pages/UsersPage.jsx:26`. **Nilai `role`/`status` harus berhuruf besar di awal** (`'Owner'`, `'Aktif'`) karena BE memvalidasi nilai persis; huruf kecil → `400`. Saat ini `pages/UsersPage.jsx:61-66` mengirim nilai apa adanya — perlu kapitalisasi di service `real`.

Buat pengguna: `POST /users` body `{ nama, email, password, role, status? }`; `status` kosong otomatis `Aktif`. Email sudah dipakai → `409`. FE mengirim `{ name, email, role, status, password }` (`pages/UserFormPage.jsx:18,81`) → `name` harus jadi `nama`.

---

## 7. Catatan khusus

1. **Nama kategori:** database `Bahan Baku` (B besar), frontend `Bahan baku` (`constants/categories.js:1`). Terjemahkan lewat `GET /categories`.
2. **`source` / `supplierType`:** belum ada kolomnya. Tunggu keputusan tim; jangan ditampilkan sebagai data tersimpan.
3. **Lampiran:** selalu lewat `fetch` + blob (header Bearer).
4. **Scan nota (OCR):** sudah tersambung ke FastAPI Gen AI. `POST /expenses/scan` menyimpan foto **dan** mengembalikan `hasil_ai` (`nama_toko`, `tanggal_nota`, `total_nominal`, `kategori_rekomendasi`, `items[]`). FE masih perlu menerjemahkan (bagian 4a). Kalau AI gagal, respons tetap `200` dengan `hasil_ai.status = 'failed'|'timeout'` dan `pesan` — tampilkan sebagai notice, jangan blokir form.
5. **Logout otomatis:** `401` dari endpoint mana pun (selain login) = sesi tidak sah → logout (`lib/axios.js:20-25`).
6. **Zona waktu:** semua "hari ini/minggu ini/bulan ini" dihitung server memakai WITA (UTC+8). FE tidak perlu mengirim tanggal hari ini. Minggu = Senin–Minggu di kedua sisi (`lib/format.js:52-55`).
7. **Kategori read-only:** tidak ada UI tambah/ubah/hapus kategori; hanya 4 kategori tetap.

---

## 8. Usulan field baru (belum dipakai FE)

Nama berikut **tidak ditemukan** di kode frontend, jadi dikeluarkan dari tabel pemetaan:

| Nama di dokumen v0.2 | Status | Keterangan |
|---|---|---|
| `totalTransactions` | **TIDAK DITEMUKAN** | FE hanya memakai `total` (`pages/ReportsPage.jsx:123`). BE punya `ringkasan.jumlah_transaksi` bila nanti mau ditampilkan. |
| `itemCount` | **TIDAK DITEMUKAN** | FE belum menampilkan jumlah barang. BE punya `jumlah_barang`. |
| `categories` | **TIDAK DITEMUKAN** | FE memakai `category` tunggal (`pages/ReportsPage.jsx:139`). |
| `receiptInfo` | **TIDAK DITEMUKAN** | FE memakai `receipt = { name, size }`. |
| `createdById` | **TIDAK DITEMUKAN** | FE hanya memakai `createdBy` (nama). BE punya `dibuat_oleh.id`. |
| `categoryId` | **TIDAK DITEMUKAN** | FE memakai `category` (nama). BE punya `kategori_id`. |
| `page` (di respons) | **TIDAK DITEMUKAN** | `pages/ReportsPage.jsx:181-183` hanya memakai `totalPages`, `total`, `pageSize`. |

---

## 9. Celah yang masih harus ditutup di FE

Ditemukan saat mencocokkan dokumen dengan kode. **Tidak diubah** (folder frontend bukan milik Back-End).

| # | Lokasi | Masalah |
|---|---|---|
| 1 | `services/expenseService.js:126-141` (`real.list`) | Mengembalikan respons BE mentah (`{ data, ringkasan, rekap_kategori, pagination }`), sedangkan `ReportsPage` membaca `items/total/totalAmount/byCategory/totalPages/pageSize`. Penerjemahan belum ada. |
| 2 | `services/expenseService.js:143-151` (`real.get/create/update/summary`) | Sama: bentuk BE (`tanggal`, `total`, `dibuat_oleh`, `lampiran_info`, `grafik_7_hari`, `kategori_teratas`) belum diterjemahkan. |
| 3 | `services/userService.js:80-99` (`real.*`) | BE mengirim `nama` + `total_pengguna`; FE membaca `name` + `total`. Belum diterjemahkan. |
| 4 | `services/userService.js:80` (`real.list`) | `role`/`status` diteruskan apa adanya; filter FE berhuruf kecil (`'owner'`, `'aktif'`) akan ditolak BE `400`. Perlu kapitalisasi. |
| 5 | `components/expense/ExpenseForm.jsx` | Tidak mengumpulkan `items`; BE mewajibkan minimal 1 item. `POST/PUT /expenses` akan `400` bila `items` tidak dibentuk dari `amount` + `category`. |
| 6 | `pages/ExpenseDetailPage.jsx:67` | Membaca `data.category` (tunggal); BE tidak menyediakannya di level atas. Perlu diturunkan dari `items`. |
| 7 | `services/scanService.js:24-33` | `real.scan` mengembalikan `{ lampiran, tipe, ukuran_byte, hasil_ai }`; `ScanNotaPage`/`ManualInputPage` mengharapkan `{ date, merchant, amount, category, items }`. Penerjemahan lihat bagian 4a. |
| 8 | `components/expense/ItemModal.jsx` | Belum memakai `POST /expenses/klasifikasi`; kategori item masih dipilih manual dari dropdown. |

---

## 10. Pertanyaan untuk Zahra

1. **Penerjemahan di `real`:** dikerjakan di `services/*.js` bagian `real`, atau minta Back-End menambah endpoint berbentuk FE? (Rekomendasi: tetap di FE, sesuai keputusan awal.)
2. **`items` pada form:** apakah UI akan menambah baris barang (nama, harga satuan, jumlah, kategori) seperti `mocks/db.js`, atau tetap satu `amount`? Kalau tetap satu, Back-End perlu keputusan: `items` dibentuk otomatis 1 baris dari `amount` + `category`, atau validasi `items` dilonggarkan.
3. **`category` di detail:** cukup diturunkan dari item dengan subtotal terbesar (seperti `summarizeItems`), atau perlu field khusus dari BE?
4. **`source` / `supplierType`:** tetap ditampilkan di UI walau tidak tersimpan? Kalau harus tersimpan, perlu kolom baru → keputusan tim Database.
5. **Filter role/status:** FE mau mengirim nilai database (`'Owner'`, `'Aktif'`) langsung, atau tetap huruf kecil dan diterjemahkan di service?
6. **Nama kategori:** apakah `constants/categories.js` akan diseragamkan menjadi `'Bahan Baku'` agar tidak perlu penerjemahan?
7. **`jumlah_transaksi` / `jumlah_barang`:** mau ditampilkan di UI? Kalau ya, tinggal ditambah di penerjemah.
