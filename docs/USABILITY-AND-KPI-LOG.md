# Interaksi Manusia dan Komputer | Si Lapis Labu (Lapis Labu AI Expense Tracker)

## 1. Definisi dan Komponen IMK

Interaksi Manusia dan Komputer (IMK) mempelajari cara merancang, mengevaluasi, dan menerapkan sistem komputer agar mudah dipakai manusia.

| Komponen | Di Si Lapis Labu |
|---|---|
| Manusia | Admin operasional (mencatat) dan Pemilik (memantau) |
| Komputer | HP atau laptop dengan aplikasi web |
| Interaksi | Foto nota, isi formulir, pilih menu, baca rekap |
| Konteks | Dipakai di sela pekerjaan yang padat |

## 2. Faktor Manusia

| Faktor | Penerapan | Catatan |
|---|---|---|
| Penglihatan | Mode terang dan gelap, nominal ditebalkan, warna status | Lihat uji kontras di bagian 9 |
| Pendengaran | Suara pada notifikasi (`notification.mp3`) | Informasi tetap tampil sebagai teks |
| Sentuhan | Tombol Pindai besar di navigasi bawah | Belum ada umpan balik getar |
| Motorik | Menu di bawah layar agar terjangkau ibu jari | Perlu diuji pada pengguna |

## 3. Evolusi Antarmuka dan Bidang Ilmu Pendukung

Antarmuka berkembang dari baris perintah, ke antarmuka grafis dengan *mouse*, lalu web, layar sentuh, dan kini antarmuka yang dibantu AI. Si Lapis Labu memakai web responsif, sentuhan, kamera, dan AI pembaca nota.

| Bidang ilmu | Kontribusi pada aplikasi |
|---|---|
| Psikologi kognitif | Menu sedikit dan konsisten; hasil AI ditampilkan untuk diperiksa sehingga pengguna tidak mengingat isi nota |
| Desain visual | Palet warna hangat, hierarki teks, bentuk kartu |
| Ergonomi | Navigasi bawah untuk pemakaian di HP |
| Ilmu komputer | Aplikasi web, validasi, AI pembaca nota |

## 4. Perangkat Input dan Output

| Jenis | Perangkat | Fungsi |
|---|---|---|
| Input | Layar sentuh, papan ketik | Mengisi data |
| Input | *Mouse* atau *touchpad* | Navigasi di laptop |
| Input | Kamera dan lampu kilat | Memindai nota |
| Output | Layar | Menampilkan rekap dan pesan |
| Output | Speaker | Suara notifikasi |

Variasi perangkat: HP, tablet, dan laptop. Di bawah lebar 1280px aplikasi memakai navigasi bawah, di atasnya memakai *sidebar*. Pemindaian di HP mengutamakan kamera, di laptop mengutamakan unggah berkas.

## 5. Ragam Dialog

| Ragam dialog | Contoh | Alasan |
|---|---|---|
| Menu | Navigasi bawah dan *sidebar* | Pengguna tidak perlu menghafal perintah |
| Pengisian formulir | Input manual dan koreksi hasil pindai | Data terstruktur |
| Ikon | Ikon menu dan kategori | Cepat dikenali |
| Manipulasi langsung | Tekan kartu atau tombol | Terasa alami di layar sentuh |
| Dialog konfirmasi | Sebelum menghapus data | Mencegah kesalahan |
| Umpan balik | *Loading*, pesan berhasil dan gagal (*toast*) | Pengguna tahu status sistem |

Skenario: Admin selesai belanja, menekan **Pindai**, memotret nota, memeriksa hasil, lalu menyimpan. Jika pindai gagal, Admin memakai **Input Manual**.

## 6. Model Interaksi

Alur pindai nota dengan **tujuh tahap aksi Norman**:

| Tahap | Contoh |
|---|---|
| 1. Menentukan tujuan | Mencatat belanja |
| 2. Membentuk niat | Memindai nota |
| 3. Menyusun urutan aksi | Buka Pindai, foto, periksa, simpan |
| 4. Menjalankan aksi | Menekan tombol |
| 5. Menangkap kondisi sistem | Melihat *loading* lalu hasil baca |
| 6. Menafsirkan | Mengecek nominal dan tanggal |
| 7. Mengevaluasi | Data muncul di Laporan |

Tahap 3 dan 4 menyangkut jurang eksekusi, diperkecil dengan tombol Pindai yang menonjol. Tahap 5 sampai 7 menyangkut jurang evaluasi, diperkecil dengan *loading* dan pesan status.

## 7. Ergonomi

| Prinsip | Yang sudah ada | Rekomendasi |
|---|---|---|
| Mudah dijangkau | Aksi utama di bawah layar | Uji dengan satu tangan |
| Mengurangi beban mata | Latar krem dan mode gelap | Perbesar teks 10 sampai 11px |
| Mengurangi ketikan | Data terisi dari foto nota | Pertahankan |
| Mencegah kesalahan | Validasi dan konfirmasi hapus | Pertahankan |

## 8. Rancangan Antarmuka

Antarmuka dirancang di Figma dengan konsep *Warm Artisanal Ledger*, lalu diterapkan dengan React dan Tailwind CSS. Keputusan desain ada di `DESIGN.md`.

## 9. Evaluasi Usability

### 9.1 Uji kontras warna (dihitung dari nilai warna, 16 Desember 2026)

Acuan WCAG tingkat AA: 4,5:1 untuk teks biasa, 3:1 untuk teks besar dan komponen antarmuka.

| Kombinasi | Rasio | Teks biasa | Teks besar |
|---|---|---|---|
| Charcoal di cream | 13,41 | Lulus | Lulus |
| Putih di charcoal-card | 12,08 | Lulus | Lulus |
| Charcoal di pumpkin | 5,77 | Lulus | Lulus |
| Putih di danger | 4,38 | Tidak lulus | Lulus |
| Putih di leaf | 4,09 | Tidak lulus | Lulus |
| Putih di pumpkin | 2,45 | Tidak lulus | Tidak lulus |

**Rekomendasi:** pakai teks *charcoal* pada tombol *pumpkin* (tercatat juga pada *CSI Register* di `docs/SERVICE-CATALOG-SLA.md`).

### 9.2 Uji tugas oleh pengguna

| Tugas | Penguji | Berhasil | Waktu | Kendala |
|---|---|---|---|---|
| Masuk ke aplikasi | [isi] | [isi] | [isi] | [isi] |
| Pindai dan simpan satu nota | [isi] | [isi] | [isi] | [isi] |
| Input manual satu pengeluaran | [isi] | [isi] | [isi] | [isi] |
| Pemilik melihat total pengeluaran | [isi] | [isi] | [isi] | [isi] |

### 9.3 Log KPI

| KPI | Target | Hasil | Tanggal |
|---|---|---|---|
| Waktu satu pencatatan | Kurang dari 90 detik | [isi — `TC-067`] | [isi] |
| Tugas berhasil tanpa bantuan | Semua tugas | [isi — `TC-072`] | [isi] |
| Penilaian kemudahan oleh UMKM | Minimal 4 dari 5 | [isi — survei UMKM] | [isi] |

### 9.4 Perbaikan setelah uji

| Temuan | Perbaikan | Status |
|---|---|---|
| Kontras teks putih di *pumpkin* rendah | Ganti warna teks tombol | Belum |
| [temuan dari pengguna] | [isi] | [isi] |