# Keamanan Sistem Informasi | Si Lapis Labu (Lapis Labu AI Expense Tracker)

## 1. Tujuan dan Prinsip Keamanan

| Prinsip | Arti | Contoh di Si Lapis Labu |
|---|---|---|
| Kerahasiaan (*confidentiality*) | Data hanya dilihat pihak berhak | Login dan peran Admin/Owner |
| Integritas (*integrity*) | Data tidak berubah tanpa izin | Hanya Admin yang dapat mengubah pengeluaran; input divalidasi |
| Ketersediaan (*availability*) | Layanan bisa dipakai saat dibutuhkan | Input manual jika AI gagal |

## 2. Ancaman, Kerentanan, dan Risiko

Tingkat risiko adalah penilaian tim.

| Aset | Ancaman | Kerentanan | Risiko |
|---|---|---|---|
| Akun pengguna | Diambil alih | Password akun demo tercantum di README | Tinggi |
| Data pengeluaran | Dilihat pihak luar | Dashboard Streamlit tidak memiliki login sendiri | Tinggi |
| Kuota AI | Disalahgunakan | Endpoint layanan AI tidak memeriksa identitas pemanggil | Tinggi |
| Database | Hilang | Prosedur *backup* belum didokumentasikan | Sedang |
| Sesi login | Token dipakai pihak lain | Token disimpan di `localStorage`; daftar *logout* hilang saat server restart | Sedang |

## 3. Keamanan Fisik

Server dan database berada di penyedia *cloud* (Vercel, Railway, Supabase, Streamlit), sehingga keamanan fisik pusat data menjadi tanggung jawab penyedia.

Rekomendasi untuk perangkat di UMKM (belum diterapkan):
- HP dan laptop memakai kunci layar.
- Perangkat tidak ditinggal dalam keadaan login di area outlet.
- Jika perangkat hilang, password segera diganti dan akun dinonaktifkan bila perlu.
- Nota fisik disimpan di satu tempat tertutup.

## 4. Kontrol Akses, Enkripsi, dan Otentikasi

| Kontrol | Penerapan | Lokasi di repo |
|---|---|---|
| Otentikasi | Login email dan password, token JWT | `backend/src/middlewares/authenticate.js` |
| Kontrol akses berbasis peran | Admin dan Owner punya hak berbeda | `backend/src/middlewares/authorize.js`, `routes/` |
| Hash password | bcrypt (*cost* 10) | `backend/src/controllers/` |
| Akun nonaktif | Akses ditolak walau token masih berlaku | `authenticate.js` |
| Batas percobaan login | 5 kali gagal per 15 menit (nilai bawaan) | `middlewares/loginLimiter.js` |
| Enkripsi saat dikirim | HTTPS dari platform *hosting* | Tautan produksi |
| Kunci rahasia | Disimpan di *environment variable* | `.env.example` |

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
| A01 *Broken Access Control* | API Back-End sudah memeriksa peran. Dashboard dan layanan AI belum dilindungi |
| A02 *Security Misconfiguration* | Header keamanan sudah ada. CORS terbuka jika `CORS_ORIGIN` kosong; layanan AI bawaannya `*` |
| A03 *Software Supply Chain Failures* | `npm audit` dependensi produksi Front-End dan Back-End: 0 temuan (16 Desember 2026). Dependensi Python belum diperiksa |
| A05 *Injection* | Nilai dari pengguna dikirim sebagai parameter query; input divalidasi dengan Joi |
| A07 *Authentication Failures* | Pembatasan percobaan login sudah ada; belum ada 2FA |
| Unggahan file | Isi file diperiksa (hanya JPG/PNG), ukuran dibatasi |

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

Dilakukan di komputer lokal (laboratorium), bukan di layanan produksi.

| ID | Skenario | Hasil diharapkan | Hasil |
|---|---|---|---|
| S1 | Akses API tanpa token | Ditolak (401) | Lulus (29 sampai 30 November) |
| S2 | Token sembarang | Ditolak (401) | Lulus (29 sampai 30 November) |
| S3 | Owner memakai endpoint Admin | Ditolak (403) | Lulus (29 sampai 30 November) |
| S4 | Admin membuka `/users` | Ditolak (403) | Lulus (29 sampai 30 November) |
| S5 | Salah password 6 kali | Percobaan ke-6 ditolak (429) | [isi] |
| S6 | Unggah file bukan gambar berekstensi `.jpg` | Ditolak (400) | [isi] |
| S7 | Kolom pencarian diisi `' OR '1'='1` | Tidak menampilkan data di luar pencarian | [isi] |
| S8 | Token lama dipakai setelah *logout* | Ditolak (401) | [isi] |

Bukti S1 sampai S4: `backend/postman/LAPORAN-TES-INTEGRASI.md`. Pengujian ini masih dasar, bukan uji penetrasi lengkap.

## 10. Penanganan Insiden

| Langkah | Yang dilakukan |
|---|---|
| 1. Lapor | Admin atau Owner menghubungi tim pengelola |
| 2. Tahan | Nonaktifkan akun, ganti password dan kunci yang bocor, matikan layanan bila perlu |
| 3. Periksa | Lihat log login dan log platform |
| 4. Pulihkan | Perbaiki celah, pulihkan data dari *backup* |
| 5. Evaluasi | Catat penyebab dan pencegahannya. Jika menyangkut data pribadi, ikuti kewajiban pemberitahuan dalam UU PDP |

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

## Perbaikan Prioritas

| No | Perbaikan | Status |
|---|---|---|
| 1 | Layanan AI hanya menerima permintaan dengan kunci dari Back-End | Belum |
| 2 | Dashboard diberi autentikasi | Belum |
| 3 | Ganti password akun demo dan hapus dari README | Belum |
| 4 | Jalankan *backup* dan uji pemulihan | Belum |
