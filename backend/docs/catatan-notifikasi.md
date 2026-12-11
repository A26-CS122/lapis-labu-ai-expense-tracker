# Catatan Notifikasi Admin

Ringkasan perilaku, endpoint, dan batasan. Kontrak resmi: `api-contract.md` §7.

## Jenis (3) dan syarat muncul

| `type` | Syarat | `id` | Teks |
|---|---|---|---|
| `reminder` | Pengingat aktif, jam WITA >= `NOTIF_JAM_PENGINGAT` (bawaan 20), belum ada nota bertanggal hari ini | `NTF-PENGINGAT-YYYY-MM-DD` | "Waktunya Catat Pengeluaran Hari Ini" / "Belum ada pengeluaran tercatat hari ini. Catat transaksi sebelum tutup toko." |
| `receipt` | Ada nota hari ini tanpa `lampiran` | `NTF-STRUK-YYYY-MM-DD` | "Lengkapi Bukti Nota" / "Masih ada N pengeluaran hari ini tanpa foto nota." |
| `summary` | Ada nota kemarin | `NTF-REKAP-YYYY-MM-DD` | "Rekap Pengeluaran Kemarin" / "Kemarin tercatat N nota dengan total Rp..." |

Dihitung saat request dari tabel `pengeluaran`. Tidak ada tabel notifikasi, tidak ada job
terjadwal. Hitungan dibatasi `id_user` milik akun yang login.

## Endpoint

| Method | Path | Akses | Body | Balasan `data` |
|---|---|---|---|---|
| GET | `/api/v1/notifications` | Admin | - | `{ items: [{ id, type, title, message, timeLabel, read, dibuat_pada }], reminderEnabled }` |
| PATCH | `/api/v1/notifications/read` | Admin | - | `{ dibaca: N }` |
| PATCH | `/api/v1/notifications/settings` | Admin | `{ reminderEnabled: boolean }` | `{ reminderEnabled }` |

`router.use(authenticate, authorize('Admin'))` di `notification.routes.js:7`.
Owner `403`, tanpa token `401`.

## Batasan yang disadari

- `read` dan `reminderEnabled` disimpan di `data/notifikasi.json` (di luar git) sehingga bertahan setelah restart. Daftar notifikasi yang sudah dijadwalkan (`terkirim`) tetap di memori.
- `timeLabel` mengikuti jam saat ini (WITA) untuk `receipt`/`summary` dan jam `NOTIF_JAM_PENGINGAT` untuk `reminder`.
- `dibuat_pada` berisi ISO waktu penjadwal menandai notifikasi terkirim (`null` bila belum). Penjadwal berjalan tiap menit dan menandai sekali per hari per akun; FE tetap polling `GET /notifications`.
- Belum ada push/FCM, tandai-per-item, maupun riwayat lebih dari hari ini/kemarin.
- `NOTIF_JAM_PENGINGAT` 0-23, nilai tidak valid -> 20 + `console.warn` sekali per nilai.

Panduan uji manual: `panduan-uji-notifikasi.md`.
