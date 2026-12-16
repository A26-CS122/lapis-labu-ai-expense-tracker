# Keamanan Sistem Informasi | Si Lapis Labu (Lapis Labu AI Expense Tracker)

## 1. Tujuan dan Prinsip Keamanan

| Prinsip | Arti | Contoh di Si Lapis Labu |
|---|---|---|
| Kerahasiaan (*confidentiality*) | Data hanya dilihat pihak berhak | Login dan peran Admin/Owner |
| Integritas (*integrity*) | Data tidak berubah tanpa izin | Hanya Admin yang dapat mengubah pengeluaran; input divalidasi |
| Ketersediaan (*availability*) | Layanan bisa dipakai saat dibutuhkan | Input manual jika AI gagal (selaras dengan `docs/SERVICE-CATALOG-SLA.md`) |

## 2. Ancaman, Kerentanan, dan Risiko

Tingkat risiko adalah penilaian tim (selaras dengan `docs/PROJECT-CHARTER.md` bagian 8.1 dan `docs/IT-GOVERNANCE.md` bagian 6).

| Aset | Ancaman | Kerentanan | Risiko |
|---|---|---|---|
| Akun pengguna | Diambil alih | Password akun demo tercantum di `README.md` | Tinggi |
| Data pengeluaran | Dilihat pihak luar | Dashboard Streamlit tidak memiliki login sendiri | Tinggi |
| Kuota AI | Disalahgunakan | Endpoint layanan AI tidak memeriksa identitas pemanggil | Tinggi |
| Database | Hilang | Prosedur *backup* belum didokumentasikan (`DSS04`) | Sedang |
| Sesi login | Token dipakai pihak lain | Token disimpan di `localStorage`; daftar *logout* hilang saat server restart | Sedang |

## 3. Keamanan Fisik

Server dan database berada di penyedia *cloud* (Vercel, Railway, Supabase, Streamlit Community Cloud), sehingga keamanan fisik pusat data menjadi tanggung jawab penyedia.

Rekomendasi untuk perangkat di UMKM (belum diterapkan):
- HP dan laptop memakai kunci layar.
- Perangkat tidak ditinggal dalam keadaan login di area outlet.
- Jika perangkat hilang, password segera diganti dan akun dinonaktifkan bila perlu.
- Nota fisik disimpan di satu tempat tertutup.

## 4. Kontrol Akses, Enkripsi, dan Otentikasi

| Kontrol | Penerapan | Lokasi di repo |
|---|---|---|
| Otentikasi | Login email dan password, token JWT | `backend/src/middlewares/authenticate.js` |
| Kontrol akses berbasis peran | Admin dan Owner punya hak berbeda | `backend/src/middlewares/authorize.js`, `backend/src/routes/` |
| Hash password | bcrypt (*cost* 10) | `backend/src/controllers/auth.controller.js`, `user.controller.js`, `profile.controller.js` |
| Akun nonaktif | Akses ditolak walau token masih berlaku | `backend/src/middlewares/authenticate.js` |
| Batas percobaan login | 5 kali gagal per 15 menit (nilai bawaan) | `backend/src/middlewares/loginLimiter.js` |
| Enkripsi saat dikirim | HTTPS dari platform *hosting* | Tautan produksi di `README.md` |
| Kunci rahasia | Disimpan di *environment variable* | `.env.example` di tiap layanan |

## 5. Kebijakan dan Prosedur (Rancangan)

1. Satu orang satu akun. Akun tidak dipinjamkan.
2. Password 8 sampai 16 karakter, berisi huruf dan angka. Password demo tidak dipakai untuk data asli.
3. Akun staf yang berhenti langsung dinonaktifkan.
4. Kunci API dan file `.env` tidak dibagikan atau di-*commit*.
5. Data di-*backup* setiap minggu dan pemulihannya diuji.
6. Foto nota hanya dipakai untuk pencatatan pengeluaran.

## 6. Keamanan Aplikasi Web

| Risiko (OWASP Top 10:2025) | Kondisi |
|---|---|
| A01 *Broken Access Control* | API Back-End dan rute Front-End (`RouteGuards.jsx`) sudah memeriksa peran. Dashboard Streamlit dan layanan AI belum dilindungi autentikasi mandiri |
| A02 *Security Misconfiguration* | Header keamanan (`securityHeaders.js`) sudah ada. CORS terbuka jika `CORS_ORIGIN` kosong; layanan AI bawaannya `*` |
| A03 *Software Supply Chain Failures* | `npm audit` dependensi produksi Front-End dan Back-End: 0 temuan (16 Desember 2026). Dependensi Python belum diperiksa |
| A05 *Injection* | Nilai dari pengguna dikirim sebagai parameter query; input divalidasi dengan Joi (`backend/src/validations/`) |
| A07 *Authentication Failures* | Pembatasan percobaan login (`loginLimiter.js`) sudah ada; belum ada 2FA |
| Unggahan file | Isi file diperiksa (hanya JPG/PNG), ukuran dibatasi (`backend/src/middlewares/upload.js`) |

**Web Application Firewall (WAF):** belum dipasang. *Rate limit* dan validasi input membantu, tetapi bukan pengganti WAF. Rekomendasi: gunakan layanan WAF di depan API jika aplikasi dipakai nyata.

## 7. Keamanan Server, Firewall, dan IDS/IPS

Tim tidak mengelola server sendiri. Aplikasi berjalan di platform terkelola, dan tim **tidak mengonfigurasi** firewall atau IDS/IPS.

| Kebutuhan | Kondisi | Rekomendasi |
|---|---|---|
| Firewall | Mengikuti platform | Batasi akses database hanya untuk layanan yang perlu |
| Deteksi intrusi (IDS) | Belum ada; hanya log login | Pantau log gagal login dan beri peringatan |
| Pencegahan intrusi (IPS) | Terbatas pada *rate limit* dan batas login | Blokir sumber yang berulang kali menyerang |
| Pembaruan | Dependensi diperiksa manual | Jalankan `npm audit` dan `pip-audit` berkala |

## 8. Hukum, Standar, dan Etika

| Acuan | Kaitan dengan aplikasi |
|---|---|
| UU No. 27 Tahun 2022 (Pelindungan Data Pribadi) | Nama dan email pengguna adalah data pribadi: kumpulkan seperlunya, jaga, dan hapus jika tidak diperlukan |
| UU No. 11 Tahun 2008 (ITE), terakhir diubah dengan UU No. 1 Tahun 2024 | Melarang akses sistem elektronik tanpa hak |
| ISO/IEC 27001 | Acuan pengelolaan keamanan informasi. Aplikasi **tidak** tersertifikasi |
| OWASP Top 10 | Acuan pemeriksaan keamanan aplikasi web |

**Etika:** data nota dari UMKM hanya dipakai untuk capstone, tidak disebarluaskan, dan informasi sensitif pihak ketiga disamarkan. Pengujian hanya dilakukan pada sistem milik sendiri dengan izin.

## 9. Pengujian Keamanan Dasar

Dilakukan di komputer lokal (laboratorium), bukan di layanan produksi secara destruktif.

| ID | Skenario | Hasil diharapkan | Hasil |
|---|---|---|---|
| S1 | Akses API tanpa token | Ditolak (401) | Lulus (29 sampai 30 November 2026) |
| S2 | Token sembarang | Ditolak (401) | Lulus (29 sampai 30 November 2026) |
| S3 | Owner memakai endpoint Admin | Ditolak (403) | Lulus (29 sampai 30 November 2026) |
| S4 | Admin membuka `/users` | Ditolak (403) | Lulus (29 sampai 30 November 2026) |
| S5 | Salah password 6 kali | Percobaan ke-6 ditolak (429) | [isi — belum tercatat di worksheet] |
| S6 | Unggah file bukan gambar (PDF / berkas palsu) | Ditolak (400) | Lulus (`TC-016`, 15 Desember 2026) |
| S7 | Kolom pencarian diisi `' OR '1'='1` | Tidak menampilkan data di luar pencarian | [isi — belum tercatat di worksheet] |
| S8 | Token lama dipakai setelah *logout* | Ditolak (401) | [isi — belum tercatat di worksheet] |

Bukti S1 sampai S4: `backend/postman/LAPORAN-TES-INTEGRASI.md`. Bukti S6 dan pengujian kontrol akses antarmuka (`TC-003` s.d. `TC-007`, `TC-017`, `TC-035`, `TC-058`): *Worksheet Pengujian Tim A26-CS122*. Pengujian ini masih dasar, bukan uji penetrasi lengkap.

## 10. Penanganan Insiden

| Langkah | Yang dilakukan |
|---|---|
| 1. Lapor | Admin atau Owner menghubungi ketua tim (Khairunisa Aprilia) selaku *service desk* |
| 2. Tahan | Nonaktifkan akun, ganti password dan kunci yang bocor, matikan layanan bila perlu |
| 3. Periksa | Lihat log login (`audit.service.js`), `ai_logs`, dan log platform |
| 4. Pulihkan | Perbaiki celah, pulihkan data dari *backup* |
| 5. Evaluasi | Catat penyebab dan pencegahannya (termasuk ke log insiden di `docs/SERVICE-CATALOG-SLA.md`). Jika menyangkut data pribadi, ikuti kewajiban pemberitahuan dalam UU PDP |

**Format laporan insiden**

| Isian | Keterangan |
|---|---|
| Tanggal dan jam | |
| Pelapor | |
| Kejadian | |
| Data atau layanan terdampak | |
| Tindakan | |
| Penyebab | |
| Pencegahan | |
| Status | |
