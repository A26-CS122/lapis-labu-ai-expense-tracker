# Keamanan Sistem Informasi | Si Lapis Labu (Lapis Labu AI Expense Tracker)

## Ringkasan

Dokumen ini berisi analisis keamanan sistem informasi pada proyek capstone Si Lapis Labu, disusun untuk memenuhi konversi mata kuliah Keamanan Sistem Informasi. Sebagian kontrol sudah diterapkan di aplikasi (login, peran Admin/Owner, *hash* password, validasi, batas percobaan login, header keamanan). Kontrol fisik, WAF, dan IDS/IPS masih berupa rekomendasi.

## 1. Tujuan dan Prinsip Keamanan

| Prinsip | Arti | Contoh di Si Lapis Labu |
|---|---|---|
| Kerahasiaan (*confidentiality*) | Data hanya dilihat pihak berhak | Login dan peran Admin/Owner |
| Integritas (*integrity*) | Data tidak berubah tanpa izin | Hanya Admin yang dapat mengubah pengeluaran; input divalidasi |
| Ketersediaan (*availability*) | Layanan bisa dipakai saat dibutuhkan | Input manual jika AI gagal (selaras dengan `docs/SERVICE-CATALOG-SLA.md`) |

## 2. Ancaman, Kerentanan, dan Risiko

Risiko = Kemungkinan x Dampak, skala 1 (rendah) sampai 3 (tinggi). Skor 6-9 tinggi, 3-4 sedang, 1-2 rendah. Nilai adalah penilaian tim.

| Aset | Ancaman | Kerentanan | K | D | Skor |
|---|---|---|---|---|---|
| Akun pengguna | Diambil alih | Password akun demo tercantum di `README.md` | 3 | 3 | 9 (tinggi) |
| Data pengeluaran | Dilihat pihak luar | Dashboard Streamlit tidak memiliki login sendiri | 2 | 3 | 6 (tinggi) |
| Kuota AI | Disalahgunakan | Endpoint layanan AI tidak memeriksa identitas pemanggil | 2 | 3 | 6 (tinggi) |
| Database | Hilang | *Backup* rutin belum berjalan | 1 | 3 | 3 (sedang) |
| Sesi login | Token dipakai pihak lain | Token di `localStorage`; daftar *logout* hilang saat server *restart* | 1 | 3 | 3 (sedang) |

**Ancaman yang relevan**

| Ancaman | Contoh di Lapis Labu | Pencegahan |
|---|---|---|
| *Social engineering* / *phishing* | Pesan palsu meminta password Admin | Password tidak dibagikan; periksa alamat situs sebelum login |
| *Ransomware* | Perangkat Admin terinfeksi | Perangkat diperbarui; data di-*backup* |
| DDoS | API dibanjiri permintaan | *Rate limit* (terbatas; tidak menahan DDoS besar) |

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

**Prinsip akses:** aplikasi memakai RBAC dengan *least privilege*: Admin mencatat pengeluaran, Owner memantau dan mengelola akun.

**Autentikasi:** saat ini satu faktor (password). MFA belum ada dan disarankan untuk akun Owner.

**Kriptografi:** password disimpan sebagai *hash* satu arah (bcrypt), bukan dienkripsi. Data dikirim lewat HTTPS (TLS), yang memakai enkripsi asimetris untuk pertukaran kunci dan enkripsi simetris untuk datanya. Token JWT ditandatangani dengan kunci rahasia (HS256); isinya tidak dienkripsi.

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
| XSS (bagian dari *Injection*) | React meng-*escape* teks secara bawaan dan kode tidak memakai `dangerouslySetInnerHTML`; belum diuji khusus |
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

PCI DSS tidak berlaku karena aplikasi tidak memproses data kartu pembayaran. Perubahan kedua UU ITE adalah UU No. 19 Tahun 2016.

**Responsible disclosure:** celah yang ditemukan dilaporkan secara tertutup ke ketua tim, diperbaiki dulu, dan tidak disebarkan.

**Etika:** data nota dari UMKM hanya dipakai untuk capstone, tidak disebarluaskan, dan informasi sensitif pihak ketiga disamarkan. Pengujian hanya dilakukan pada sistem milik sendiri dengan izin.

## 9. Pengujian Keamanan Dasar

Dilakukan di komputer lokal (laboratorium), bukan di layanan produksi secara destruktif.

Pengujian ini tergolong *vulnerability assessment* dan uji dasar, bukan uji penetrasi penuh. Ruang lingkupnya hanya sistem milik tim.

| ID | Skenario | Hasil diharapkan | Hasil |
|---|---|---|---|
| S1 | Akses API tanpa token | Ditolak (401) | Lulus (29 sampai 30 November 2026) |
| S2 | Token sembarang | Ditolak (401) | Lulus (29 sampai 30 November 2026) |
| S3 | Owner memakai endpoint Admin | Ditolak (403) | Lulus (29 sampai 30 November 2026) |
| S4 | Admin membuka `/users` | Ditolak (403) | Lulus (29 sampai 30 November 2026) |
| S5 | Salah password 6 kali | Percobaan ke-6 ditolak (429) | Lulus: 429 (17 Desember 2026, salinan lokal); skenario di Postman 23.6 |
| S6 | Unggah file bukan gambar (PDF / berkas palsu) | Ditolak (400) | Lulus (`TC-016`, 15 Desember 2026) |
| S7 | Kolom pencarian diisi `' OR '1'='1` | Tidak menampilkan data di luar pencarian | Lulus: 0 data (17 Desember 2026, salinan lokal) |
| S8 | Token lama dipakai setelah *logout* | Ditolak (401) | Lulus: 401 (17 Desember 2026, salinan lokal); skenario di Postman 24.8 |
| S9 | Token yang sudah *logout* dipakai setelah server *restart* | Ditolak (401) | **Belum aman:** token berlaku lagi setelah *restart*, tercatat di `backend/docs/catatan-keamanan.md`. Perbaikan: simpan daftar token di database |

S5, S7, S8, dan S9 diperiksa pada salinan lokal (commit `0a5750a`). Skenario S5 dan S8 juga tersedia di koleksi Postman (`backend/postman/`), tetapi hasilnya belum masuk laporan tes.

Bukti S1 sampai S4: `backend/postman/LAPORAN-TES-INTEGRASI.md`. Bukti S6 dan pengujian kontrol akses antarmuka (`TC-003` s.d. `TC-007`, `TC-017`, `TC-035`, `TC-058`): *Worksheet Pengujian Tim A26-CS122*. Pengujian ini masih dasar, bukan uji penetrasi lengkap.

## 10. Penanganan Insiden

Mengikuti empat fase NIST SP 800-61. Pemilik atau Admin melapor ke ketua tim (Khairunisa Aprilia), lalu tim menangani dan memberi tahu Pemilik setelah selesai.

| Fase | Yang dilakukan |
|---|---|
| 1. Persiapan | Kontak lapor disepakati, *backup* mingguan disiapkan |
| 2. Deteksi dan analisis | Lihat log login (`audit.service.js`), `ai_logs`, dan log platform; tentukan tingkat keparahan |
| 3. Penahanan, pemberantasan, pemulihan | Nonaktifkan akun, ganti password dan kunci yang bocor, perbaiki celah, pulihkan dari *backup*, uji kembali |
| 4. Pascainsiden | Catat penyebab dan pencegahan. Jika menyangkut data pribadi, ikuti kewajiban pemberitahuan UU PDP |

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
