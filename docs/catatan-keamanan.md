# Catatan keamanan autentikasi

Bagian ini menjawab materi Keamanan Informasi (otentikasi, kontrol akses, pencegahan penyalahgunaan) yang diterapkan di endpoint login.

## Yang sudah diterapkan

| Kontrol | Perilaku | Letak |
|---|---|---|
| Pesan gagal generik | Email salah dan password salah sama-sama `401` "Email atau kata sandi yang Anda masukkan salah." sehingga penyerang tidak tahu email mana yang terdaftar | `auth.controller.js` |
| Waktu balas seragam | Email tak terdaftar tetap menjalankan `bcrypt.compare` terhadap hash dummy, jadi waktu respons tidak membocorkan keberadaan akun | `auth.controller.js` (`HASH_DUMMY`) |
| Pembatasan percobaan | Maksimal `LOGIN_MAKS_GAGAL` (bawaan 5) kegagalan per pasangan IP + email dalam `LOGIN_JENDELA_MENIT` (bawaan 15 menit). Percobaan berikutnya `429` + header `Retry-After` detik | `middlewares/loginLimiter.js` |
| Reset penghitung | Login berhasil menghapus catatan gagal untuk pasangan itu | `loginLimiter.catatSukses` |
| Kebijakan password | 8–16 karakter, wajib memuat huruf dan angka (Joi). Berlaku saat buat user, ubah user, reset password Owner, dan ganti password profil | `validations/user.validation.js`, `validations/profile.validation.js` |
| Header keamanan | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, `Cross-Origin-Resource-Policy: same-site`, `X-Powered-By` dihapus | `middlewares/securityHeaders.js` + `app.js` |
| Hash password | `bcrypt` cost 10, kolom `password` tidak pernah dikirim di respons | sudah ada sejak awal |
| Akun nonaktif | Status selain `Aktif` ditolak `403` setelah password benar | `auth.controller.js` |
| Logout mencabut token | `POST /auth/logout` menyimpan `jti` token ke daftar cabut sampai `exp`, token lama jadi `401` | `utils/tokenBlacklist.js`, `middlewares/authenticate.js` |
| Audit login | Setiap login berhasil/gagal dan logout ditulis ke `logs/auth.log` (JSON Lines, jam WITA) | `services/audit.service.js` |
| Batas menyeluruh | Semua endpoint dibatasi `RATE_MAKS` (bawaan 1000) per IP per `RATE_JENDELA_MENIT` (bawaan 15 menit) | `middlewares/rateLimit.js` |

Pengaturan bisa diubah lewat `.env`:

```
LOGIN_MAKS_GAGAL=5
LOGIN_JENDELA_MENIT=15
```

## Batasan yang disadari

- Penghitung disimpan di memori proses: hilang saat server restart dan tidak berlaku lintas instans. Cukup untuk satu instans; kalau nanti di-scale, pindahkan ke Redis atau tabel sendiri.
- Kunci memakai IP + email, sehingga penyerang dengan banyak IP tetap bisa menebak satu akun; sebaliknya pengguna sah dari banyak IP tidak saling mengunci.
- Belum ada CAPTCHA, verifikasi email, 2FA, maupun refresh token. Token berlaku sampai `JWT_EXPIRES_IN` (bawaan `1d`) dan hanya bisa dicabut lewat logout.
- Daftar token tercabut disimpan di memori, jadi hilang saat restart (token yang sudah logout otomatis berlaku lagi setelah server hidup ulang).
- `logs/auth.log` belum dirotasi; ukurannya tumbuh terus.
- Di belakang reverse proxy (Tailscale Funnel, Nginx) `req.ip` berisi IP proxy, jadi kunci praktis menjadi email saja. Aktifkan `app.set('trust proxy', 1)` bila ingin IP klien asli ikut dipakai.
- Upaya login yang gagal belum dicatat ke tabel audit.

## Uji cepat

```bash
for i in 1 2 3 4 5; do curl -s -o /dev/null -w "%{http_code} " -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" -d '{"email":"admin@lapislabu.test","password":"salah12345"}'; done
curl -s -D- -o /dev/null -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" -d '{"email":"admin@lapislabu.test","password":"salah12345"}'
```

Hasil yang diharapkan: lima `401`, lalu `429` dengan `Retry-After: 900`.
