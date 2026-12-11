# Panduan Uji Manual — Notifikasi Admin

Panduan ini untuk mencoba sendiri lewat Postman. Tidak mengubah skema database dan tidak menyentuh akun `USR-001`/`USR-002`.

Semua data uji memakai awalan `ZZ-TEST` supaya mudah dikenali dan dihapus di langkah 7.

> Singkatan penting: **WITA = UTC+8**. "Hari ini" dan "kemarin" selalu menurut WITA, bukan jam laptop kalau laptop disetel ke zona lain.

Variabel Postman yang dipakai di bawah (isi di tab *Environment*):

| Variabel | Isi |
|---|---|
| `baseUrl` | `http://localhost:3000/api/v1` |
| `adminToken` | hasil login langkah 1 |
| `ownerToken` | opsional, untuk uji 403 |
| `kategoriId` | id dari `GET /categories`, contoh `KAT-001` |
| `hariIniWita` | tanggal hari ini WITA, format `YYYY-MM-DD` |
| `kemarinWita` | tanggal kemarin WITA |

Cara menghitung tanggal (jalankan di Pre-request Script salah satu request):

```js
const wita = (n) => new Date(Date.now() + 8 * 3600 * 1000 + n * 24 * 3600 * 1000).toISOString().slice(0, 10);
pm.environment.set('hariIniWita', wita(0));
pm.environment.set('kemarinWita', wita(-1));
```

---

## 1. Login Admin

`POST {{baseUrl}}/auth/login`

```json
{ "email": "admin@lapislabu.test", "password": "admin123" }
```

Simpan `data.token` ke `adminToken`. Penghitung: `USR-001`, role `Admin`.

---

## 2. Skenario `receipt` (nota hari ini tanpa foto)

### 2.1 Pastikan baseline

`GET {{baseUrl}}/notifications` — perhatikan `items`. Kalau sudah ada item `receipt`, catat dulu angkanya, karena angka di langkah berikut dihitung dari jumlah nota hari ini **tanpa** `lampiran`.

### 2.2 Simpan nota hari ini tanpa lampiran

`POST {{baseUrl}}/expenses` (header `Authorization` + `Content-Type: application/json`)

```json
{
  "tanggal": "{{hariIniWita}}",
  "nama_toko": "ZZ-TEST Notif Manual",
  "catatan": "ZZ-TEST uji notifikasi",
  "lampiran": null,
  "items": [
    { "nama_barang": "ZZ-TEST Labu", "harga_satuan": 10000, "jumlah": 1, "kategori_id": "{{kategoriId}}" }
  ]
}
```

Harapan: `201`, dan nota muncul di `GET /expenses`.

### 2.3 Lihat notifikasi

`GET {{baseUrl}}/notifications`

Harapan: ada item `type: "receipt"` dengan `id` berbentuk `NTF-STRUK-{{hariIniWita}}` dan pesan `Masih ada N pengeluaran hari ini tanpa foto nota.` — `N` harus sama dengan jumlah nota hari ini yang `lampiran`-nya kosong (cek dengan `GET /expenses?dari={{hariIniWita}}&sampai={{hariIniWita}}`).

> Notifikasi bersifat **per akun**: yang dihitung hanya nota milik akun yang login. Nota buatan Admin lain tidak muncul untuk Anda, dan sebaliknya. Pastikan pengujian memakai akun yang sama untuk membuat dan melihat.

### 2.4 Isi lampiran pada nota itu

`PUT {{baseUrl}}/expenses/{{idNota}}`

```json
{
  "tanggal": "{{hariIniWita}}",
  "nama_toko": "ZZ-TEST Notif Manual",
  "catatan": "ZZ-TEST uji notifikasi",
  "lampiran": "nota-uji-manual.png",
  "items": [
    { "nama_barang": "ZZ-TEST Labu", "harga_satuan": 10000, "jumlah": 1, "kategori_id": "{{kategoriId}}" }
  ]
}
```

`GET /notifications` lagi — harapan: item `receipt` hilang (kalau tidak ada nota hari ini lain yang tanpa lampiran).

---

## 3. Skenario `summary` (nota kemarin)

`POST {{baseUrl}}/expenses`

```json
{
  "tanggal": "{{kemarinWita}}",
  "nama_toko": "ZZ-TEST Notif Kemarin",
  "catatan": "ZZ-TEST uji rekap kemarin",
  "lampiran": null,
  "items": [
    { "nama_barang": "ZZ-TEST A", "harga_satuan": 15000, "jumlah": 2, "kategori_id": "{{kategoriId}}" },
    { "nama_barang": "ZZ-TEST B", "harga_satuan": 20000, "jumlah": 1, "kategori_id": "{{kategoriId}}" }
  ]
}
```

Total nota = 50.000.

`GET {{baseUrl}}/notifications` — harapan: item `type: "summary"`, `id` = `NTF-REKAP-{{kemarinWita}}`, pesan memuat jumlah nota **dan** total rupiah yang sama dengan `ringkasan.total` dari `GET /expenses?dari={{kemarinWita}}&sampai={{kemarinWita}}` (dengan nota di atas: `1 nota`, `Rp50.000`).

---

## 4. Skenario `reminder` kapan saja (tanpa menunggu pukul 20.00)

1. Buka `.env` back-end, tambahkan:
   ```
   NOTIF_JAM_PENGINGAT=0
   ```
2. Restart server (`Ctrl + C`, lalu `npm run dev`).
3. Pastikan **tidak ada** nota bertanggal hari ini: `GET {{baseUrl}}/expenses?dari={{hariIniWita}}&sampai={{hariIniWita}}`. Kalau ada, hapus dulu (`DELETE /expenses/{{id}}`) atau ubah tanggalnya.
4. `GET {{baseUrl}}/notifications`.

Harapan: ada item `type: "reminder"`, `id` = `NTF-PENGINGAT-{{hariIniWita}}`, `timeLabel` tetap `Hari ini, 20.00` walau ambangnya sudah diubah.

Kosongkan kembali `NOTIF_JAM_PENGINGAT` (atau isi `20`) dan restart untuk perilaku normal.

---

## 5. `PATCH /read` dan `PATCH /settings`

- `PATCH {{baseUrl}}/notifications/read` tanpa body → `200`, `data.dibaca` = jumlah item yang tadi tampil. `GET` sesudahnya: semua item `read: true`.
- `PATCH {{baseUrl}}/notifications/settings` body `{ "reminderEnabled": false }` → `200`, `data.reminderEnabled: false`; `GET` menampilkan `reminderEnabled: false` dan tidak memuat item `reminder`.
- Body `{}` atau `{ "reminderEnabled": "ya" }` → `400`, `errors[0].field = "reminderEnabled"`.
- `reminderEnabled: true` untuk mengaktifkan lagi.

## 6. Efek restart (perilaku, bukan bug)

Restart server: semua item kembali `read: false` dan `reminderEnabled` kembali `true`. Statusnya disimpan di memori proses, belum di database.

Akses: `GET /notifications` dengan `ownerToken` → `403`; tanpa header → `401`; token ngawur → `401`.

## 7. Membersihkan data uji

1. Cari nota uji: `GET {{baseUrl}}/expenses?search=ZZ-TEST` (atau `q=`), lalu `DELETE {{baseUrl}}/expenses/{{id}}` untuk setiap `LLP-…` hasilnya.
2. Pastikan bersih: `GET {{baseUrl}}/expenses?search=ZZ-TEST` → `pagination.total_data` = `0`.
3. Kalau ada lampiran uji, hapus file `nota-uji-manual.png` dari folder `backend/uploads/` (atau biarkan, tidak dipakai baris mana pun).
4. `GET {{baseUrl}}/notifications` → item `receipt`/`summary` untuk tanggal uji sudah tidak ada.
