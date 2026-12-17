# Interaksi Manusia dan Komputer | Si Lapis Labu (Lapis Labu AI Expense Tracker)

## Ringkasan

Dokumen ini berisi analisis Interaksi Manusia dan Komputer (IMK) pada proyek capstone Si Lapis Labu, disusun untuk memenuhi konversi mata kuliah IMK. Isinya mencakup faktor manusia, evolusi antarmuka, perangkat input dan output, ragam dialog, delapan aturan emas Shneiderman, model interaksi, pengukuran *usability*, ergonomi, hasil uji kontras warna WCAG AA, serta log KPI pengujian.

## 1. Definisi dan Komponen IMK

IMK (*Human-Computer Interaction*) mempelajari cara merancang, mengevaluasi, dan menerapkan sistem komputer interaktif agar aman, efektif, efisien, mudah dipelajari, dan menyenangkan bagi manusia. Pusat perancangannya adalah pengguna (*human-centered design*), bukan mesin.

| Komponen | Di Si Lapis Labu |
|---|---|
| Manusia | Admin operasional (mencatat) dan Pemilik (memantau) |
| Komputer | HP atau laptop dengan aplikasi web |
| Interaksi | Foto nota, isi formulir, pilih menu, baca rekap |
| Konteks | Dipakai di sela pekerjaan yang padat, sering sambil memegang nota belanja |

Karena penggunanya bukan orang teknis, perancangan memakai dasar wawancara dan Use Case (bagian Aktor dan Skenario), lalu mockup Figma sebelum pengembangan (`DESIGN.md`).

## 2. Faktor Manusia

| Faktor | Penerapan | Bukti di proyek | Keterbatasan |
|---|---|---|---|
| Penglihatan | Latar krem mengurangi silau, mode gelap, huruf Inter, nominal ditebalkan. Status tidak hanya bergantung pada warna: pesan galat memakai ikon dan teks, pesan sukses dan gagal memakai ikon berbeda (centang dan tanda seru) | `src/index.css`, `ui/Field.jsx`, `ui/Feedback.jsx` | Banyak teks 11 px (32 tempat), 10 px (14 tempat), dan 9 px (1 tempat). Lihat bagian 9.1 untuk kontras |
| Pendengaran | Suara pada notifikasi, bisa dimatikan pengguna. Informasi tetap tampil sebagai teks | `lib/notifSound.js`, `public/sounds/notification.mp3` | Suara hanya berbunyi saat tab aplikasi terbuka |
| Sentuhan | Elemen interaktif memberi umpan balik visual saat disentuh (mengecil sedikit) | `ui/Button.jsx`, `layout/BottomNav.jsx` | Belum ada umpan balik getar (haptik) |
| Motorik (Hukum Fitts) | Tombol Pindai berukuran 64 px di tengah navigasi bawah, dekat ibu jari. Tombol standar bertinggi sekitar 44 px (dihitung dari kelas `py-3` dan `text-sm`) | `layout/BottomNav.jsx`, `ui/Button.jsx` | Ukuran area sentuh belum diukur langsung di perangkat |
| Memori jangka pendek (Hukum Miller) | Menu Admin 5 item dan Owner 4 item. Alur pindai dipecah menjadi 3 langkah. Hasil baca AI tampil di layar yang sama dengan formulir koreksi | `config/navigation.js`, `scan/ScanMobile.jsx` (`STEPS`) | Formulir input manual memuat tanggal, toko, daftar barang, dan lampiran dalam satu halaman |

Buta warna: pembeda status utama (galat, sukses) selalu disertai ikon dan teks, sehingga tidak bergantung pada pasangan merah dan hijau saja. Ikon kategori (`CategoryIcon.jsx`) bersifat pelengkap dan ditandai `aria-hidden`, sedangkan nama kategori (Bahan Baku, Kemasan, Operasional, Lainnya) tetap ditulis sebagai teks.

## 3. Evolusi Antarmuka dan Bidang Ilmu Pendukung

Antarmuka berevolusi dari baris perintah (*Command Line Interface*), ke antarmuka grafis (GUI) dengan paradigma WIMP (*Windows, Icons, Menus, Pointer*) yang dipelopori Xerox PARC pada 1970-an (Xerox Alto dan Star), lalu ke antarmuka sentuh dan alami (*Natural User Interface*) seperti multi-sentuh, suara, dan kamera.

| Era | Ciri | Di Si Lapis Labu |
|---|---|---|
| CLI | Ketik perintah | Tidak dipakai. Pengguna tidak perlu menghafal perintah |
| GUI (WIMP) | Jendela, ikon, menu, penunjuk | Tampilan desktop: *sidebar* berisi menu dan ikon, penunjuk *mouse* |
| Sentuh dan alami | Sentuhan, kamera, AI | Tampilan HP: navigasi bawah, kamera belakang untuk memotret nota, AI membaca isi nota |

| Bidang ilmu | Kontribusi pada aplikasi |
|---|---|
| Psikologi kognitif | Menu sedikit dan konsisten (Hukum Miller). Hasil AI ditampilkan untuk diperiksa sehingga pengguna tidak perlu mengingat isi nota |
| Ergonomi | Navigasi bawah untuk satu tangan di HP. Latar krem dan mode gelap untuk mengurangi beban mata |
| Desain grafis dan tipografi | Sistem desain *Warm Artisanal Ledger*, hierarki teks, huruf Inter (`DESIGN.md`) |
| Ilmu komputer dan rekayasa perangkat lunak | React, Tailwind CSS, API Express, layanan AI pembaca nota |
| Antropologi dan sosiologi | Wawancara dengan Pemilik dan Admin untuk memahami kebiasaan kerja dan masalah nota hilang (dokumen Use Case) |
| Linguistik | Istilah sehari-hari berbahasa Indonesia (Pindai, Manual, Laporan) dan pesan galat yang menjelaskan tindakan perbaikan |

## 4. Perangkat Input dan Output

| Jenis | Perangkat | Fungsi di aplikasi |
|---|---|---|
| Input | Layar sentuh, papan ketik | Mengisi data |
| Input | *Mouse* atau *touchpad* | Navigasi di laptop |
| Input (pemindai) | Kamera dan lampu kilat HP | Memindai nota menjadi gambar digital (`useCamera.js`, `ScanMobile.jsx`) |
| Input (berkas) | Unggah dari galeri atau berkas | Alternatif di laptop (`ScanDesktop.jsx`) |
| Output | Layar | Menampilkan rekap, grafik, dan pesan |
| Output | Speaker | Suara notifikasi |
| Output (cetak) | Berkas PDF laporan | Dapat dicetak sebagai salinan fisik (`ExportPdfPage.jsx`) |
| Hibrida | Layar sentuh | Input sekaligus output pada HP dan tablet |

Perangkat yang tidak dipakai: pen tablet, mikrofon pengenal suara, dan perangkat haptik. Alasannya, kebutuhan pengguna hanya memotret nota dan membaca rekap.

Variasi perangkat: HP, tablet, dan laptop. Di bawah lebar 1280 px aplikasi memakai navigasi bawah, di atasnya memakai *sidebar*. Pemindaian di HP mengutamakan kamera, di laptop mengutamakan unggah berkas.

## 5. Ragam Dialog

| Ragam dialog | Dipakai? | Contoh di aplikasi | Alasan |
|---|---|---|---|
| *Command language* | Tidak | - | Pengguna harus menghafal sintaks, tidak cocok untuk Admin non-teknis |
| Menu | Ya | Navigasi bawah dan *sidebar* | Pengguna cukup mengenali pilihan |
| *Form filling* | Ya | Input manual dan koreksi hasil pindai, dengan pesan galat di bawah kolom (`ExpenseForm.jsx`, `lib/validators.js`) | Data terstruktur |
| *Question and answer* (bertahap) | Sebagian | Alur pindai 3 langkah: ambil foto, tinjau dan koreksi, simpan (`STEPS` di `ScanMobile.jsx`) | Memandu pengguna baru |
| Manipulasi langsung | Ya | Memotret nota lewat kamera, menekan kartu transaksi, pengalih tema | Terasa alami di layar sentuh |
| Bahasa alami | Tidak | - | AI hanya membaca nota, belum ada dialog percakapan |

**Ikon dan grafik.** Ikon menu selalu disertai label teks (`config/navigation.js`), ikon kategori hanya pelengkap nama kategori yang tertulis, dan grafik tren tampil di Beranda. Ikon tidak berdiri sendiri karena tidak semuanya bermakna universal.

**Konsistensi.** Tombol, kolom isian, kartu, dan dialog memakai komponen bersama di `src/components/ui/` dan token desain di `src/index.css`.

Skenario: Admin selesai belanja, menekan **Pindai**, memotret nota, memeriksa hasil, lalu menyimpan. Jika pindai gagal, Admin memakai **Input Manual**.

## 6. Delapan Aturan Emas Shneiderman

| Aturan | Penerapan | Bukti di proyek |
|---|---|---|
| Konsistensi | Komponen, istilah, dan warna sama di semua halaman | `components/ui/`, `src/index.css` |
| Kegunaan universal | Dua tampilan sesuai perangkat dan peran. Pemula memakai alur pindai bertahap, jalan pintas berupa tombol Pindai langsung dari navigasi. Mode terang dan gelap | `layout/`, `ThemeContext.jsx` |
| Umpan balik informatif | *Loading* saat OCR ("Sedang membaca teks pada nota..."), *toast* sukses dan gagal, pesan galat login | `ui/Spinner.jsx`, `ToastContext.jsx`, `ui/Feedback.jsx` |
| Dialog menuju penutupan | Alur pindai, tinjau, simpan berakhir dengan *toast* "Pengeluaran berhasil disimpan" | `ManualInputPage.jsx`, `ScanMobile.jsx` |
| Mencegah kesalahan | Validasi kolom, hanya file JPG dan PNG maksimal 10 MB di Front-End/Back-End (maks 5 MB di Layanan AI), nota yang tidak terbaca mengarahkan ke input manual, tombol nonaktif saat memproses | `lib/validators.js`, `scan/ScanMobile.jsx`, backend `upload.js` |
| Pembalikan aksi | Hasil AI dapat dikoreksi sebelum disimpan, data dapat diubah, dialog "Batalkan perubahan?" | `EditExpensePage.jsx`, `ui/ConfirmDialog.jsx` |
| Pengguna memegang kendali | Admin memeriksa nominal, tanggal, dan kategori sebelum menyimpan. Tidak ada penyimpanan otomatis | `ExpenseForm.jsx` |
| Mengurangi beban memori jangka pendek | Menu 4 sampai 5 item, ringkasan di Beranda, filter laporan dengan tombol Reset | `config/navigation.js`, `ReportsPage.jsx` |

Keterbatasan: penghapusan data tidak dapat dibatalkan setelah dikonfirmasi (tidak ada *undo*).

## 7. Model Interaksi

### 7.1 Siklus aksi Norman pada alur pindai nota

| Tahap | Contoh |
|---|---|
| 1. Menentukan tujuan | Mencatat belanja |
| 2. Membentuk niat | Memindai nota |
| 3. Menyusun urutan aksi | Buka Pindai, foto, periksa, simpan |
| 4. Menjalankan aksi | Menekan tombol |
| 5. Menangkap kondisi sistem | Melihat *loading* lalu hasil baca |
| 6. Menafsirkan | Mengecek nominal dan tanggal |
| 7. Mengevaluasi | Data muncul di Laporan |

- **Jurang eksekusi** (*gulf of execution*, tahap 3 dan 4) diperkecil dengan tombol Pindai yang menonjol dan alur bertahap.
- **Jurang evaluasi** (*gulf of evaluation*, tahap 5 sampai 7) diperkecil dengan *loading*, *toast*, dan data yang langsung muncul di Laporan.
- ***Affordance***: tombol Pindai berbentuk lingkaran besar berwarna utama dengan bayangan sehingga tampak dapat ditekan. Tombol nonaktif tampak lebih pudar.

### 7.2 Kerangka Abowd dan Beale

| Penerjemahan | Di Si Lapis Labu |
|---|---|
| Artikulasi (pengguna ke input) | Admin memotret nota atau mengetik data |
| Kinerja (input ke sistem) | Aplikasi mengirim foto ke backend, layanan AI membaca teks dan menebak kategori |
| Presentasi (sistem ke output) | Hasil baca tampil di formulir koreksi |
| Observasi (output ke pengguna) | Admin memeriksa nominal dan tanggal, lalu menyimpan |

## 8. Usability dan Ergonomi

### 8.1 Lima komponen Nielsen

| Komponen | Penerapan | Cara mengukur |
|---|---|---|
| *Learnability* | Alur 3 langkah, istilah sehari-hari, petunjuk singkat di halaman pindai | Uji pengguna baru (bagian 9.2) |
| *Efficiency* | Data terisi otomatis dari foto, tercapai dalam 60 detik (< 90 detik) | Uji stopwatch (`TC-067`) |
| *Memorability* | Menu sedikit dan tetap | Uji penggunaan berulang |
| *Errors* | Validasi, konfirmasi hapus, input manual sebagai cadangan | Jumlah galat saat uji (bagian 9.2) |
| *Satisfaction* | Tampilan hangat, mode gelap | Survei UMKM minimal 4 dari 5 |

### 8.2 Tiga ukuran ISO 9241-11

| Ukuran | Indikator proyek | Target |
|---|---|---|
| Efektivitas | Akurasi baca nominal dan tanggal, tugas selesai tanpa galat | 100% nota jelas (`TC-009`), semua tugas berhasil (`TC-072`) |
| Efisiensi | Waktu satu pencatatan | **60 detik** (< 90 detik, `TC-067`) |
| Kepuasan | Penilaian kemudahan oleh UMKM | Minimal 4 dari 5 |

### 8.3 Ergonomi

| Prinsip | Yang sudah ada |
|---|---|
| Mudah dijangkau | Aksi utama di bawah layar, tombol Pindai dekat ibu jari |
| Mengurangi beban mata | Latar krem dan mode gelap |
| Mengurangi ketikan | Data terisi dari foto nota |
| Mencegah kesalahan | Validasi dan konfirmasi hapus |
| Posisi kerja di laptop | Saran untuk Admin: bagian atas layar sejajar/sedikit di bawah mata, jarak ±50–70 cm |

## 9. Evaluasi Usability

### 9.1 Uji kontras warna (dihitung dari nilai warna di `src/index.css`)

Acuan WCAG tingkat AA: 4,5:1 untuk teks biasa, 3:1 untuk teks besar dan komponen antarmuka.

| Kombinasi | Rasio | Teks biasa | Teks besar | Dipakai di |
|---|---|---|---|---|
| Charcoal di cream | 13,41 | Lulus | Lulus | Teks utama mode terang |
| Putih di charcoal-card | 12,08 | Lulus | Lulus | Teks pada kartu mode gelap |
| Charcoal di pumpkin | 5,77 | Lulus | Lulus | Belum dipakai |
| Putih di danger | 4,38 | Tidak lulus | Lulus | Tombol bahaya |
| Danger di putih | 4,38 | Tidak lulus | Lulus | Pesan galat di bawah kolom (`text-xs`) |
| Putih di leaf | 4,09 | Tidak lulus | Lulus | Lencana dan status sukses |
| Putih di pumpkin | 2,45 | Tidak lulus | Tidak lulus | Tombol utama dan tombol Pindai |

### 9.2 Uji tugas oleh pengguna

| Tugas | Penguji | Berhasil | Waktu | Kendala |
|---|---|---|---|---|
| Masuk ke aplikasi | Admin / Owner | Berhasil | Cepat | Tidak ada |
| Pindai dan simpan satu nota | Admin | Berhasil | 60 detik | Tidak ada (nota jelas) |
| Input manual satu pengeluaran | Admin | Berhasil | < 90 detik | Tidak ada |
| Pemilik melihat total pengeluaran | Owner | Berhasil | Cepat | Tidak ada |

### 9.3 Log KPI

Angka pada tabel ini diselaraskan dengan **MEA01** di `docs/IT-GOVERNANCE.md`.

| KPI | Target | Hasil | Tanggal |
|---|---|---|---|
| Waktu satu pencatatan | Kurang dari 90 detik | **60 detik** (`TC-067`) | Desember 2026 |
| Akurasi baca nominal dan tanggal | Minimal 80% | **100%** untuk nota jelas; nota buram/bukan nota/PDF divalidasi & *fallback* ke input manual (`TC-009`) | Desember 2026 |
| Tugas berhasil tanpa bantuan | Semua tugas | **Berhasil & dipahami** (`TC-072`) | Desember 2026 |
| Penilaian kemudahan oleh UMKM | Minimal 4 dari 5 | Demo final UMKM dijadwalkan **18 Desember 2026** | 18 Des 2026 |