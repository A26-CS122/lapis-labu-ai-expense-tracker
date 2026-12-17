# Sistem Pendukung Keputusan | Si Lapis Labu (Lapis Labu AI Expense Tracker)

## Ringkasan

Dokumen ini berisi analisis Sistem Pendukung Keputusan (SPK) pada proyek capstone Si Lapis Labu, disusun untuk memenuhi konversi mata kuliah Sistem Pendukung Keputusan. Isinya mencakup konsep dan arsitektur SPK, tahapan pengambilan keputusan (Simon), tabel dan pohon keputusan, simulasi pembobotan multi-kriteria (AHP, SAW, TOPSIS), logika *fuzzy* Sugeno, serta evaluasi model peramalan. Bagian analitik dashboard (aturan kenaikan harga > 10%, deteksi anomali Z-score, dan regresi) sudah berjalan di prototipe, sedangkan metode AHP, SAW, TOPSIS, dan *fuzzy* bersifat simulasi analisis akademik berbasis dataset proyek.

## 1. Konsep SPK

SPK adalah sistem yang menyediakan data dan model untuk **membantu** orang mengambil keputusan. Keputusan akhir tetap di tangan pengguna.

| Sistem | Fungsi utama | Contoh |
|---|---|---|
| Sistem pencatatan transaksi | Mencatat | Input nota |
| Sistem informasi manajemen | Merangkum | Rekap bulanan |
| SPK | Membantu memilih tindakan | Item mana yang harus dicek lebih dulu |

## 2. Arsitektur dan Komponen

| Komponen | Di Si Lapis Labu |
|---|---|
| Data | Database PostgreSQL di Supabase berisi nota, item, kategori, dan harga (`ARCHITECTURE.md` bagian 7) |
| Model | Aturan kenaikan harga (> 10%), Z-score deteksi anomali, regresi |
| Antarmuka | Dashboard Streamlit di Beranda Owner (`StreamlitBeranda`) |
| Pengguna | Pemilik UMKM (Ibu Oktifani Puji Fitriani) |

Alur: Admin mencatat, data tersimpan, model mengolah, dashboard menampilkan, Pemilik memutuskan.

## 3. Proses Pengambilan Keputusan

| Tahap (Simon) | Penerapan |
|---|---|
| *Intelligence* (mengenali masalah) | Dashboard menandai harga naik atau transaksi janggal |
| *Design* (menyusun pilihan) | Cek nota, ganti pemasok, kurangi pembelian, atau biarkan |
| *Choice* (memilih) | Pemilik memilih tindakan |
| *Implementation* (menjalankan) | Pilihan dijalankan, lalu dipantau |

## 4. Tabel dan Pohon Keputusan

| Kondisi | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| Ada transaksi ditandai anomali? | Ya | Tidak | Tidak | Tidak |
| Harga satuan naik lebih dari 10%? | - | Ya | Ya | Tidak |
| Satuan atau jumlah di nota sudah sesuai? | - | Tidak | Ya | - |
| **Tindakan** | Periksa nota | Perbaiki data | Bandingkan pemasok | Lanjut pantau |

```mermaid
flowchart TD
    A{Ada anomali?} -- Ya --> B[Periksa nota]
    A -- Tidak --> C{Harga naik > 10%?}
    C -- Tidak --> D[Lanjut pantau]
    C -- Ya --> E{Data nota sesuai?}
    E -- Tidak --> F[Perbaiki data]
    E -- Ya --> G[Bandingkan pemasok]
```

## 5. Simulasi Pembobotan: Item Mana yang Dicek Lebih Dulu?

> **Catatan akademik:** Perhitungan AHP, SAW, TOPSIS, dan Logika Fuzzy pada bagian 5–6 merupakan simulasi analisis berbasis dataset transaksi proyek (bukan modul otomatis di dalam kode aplikasi).

**Data:** 600 baris item Bahan Baku (1 Agustus sampai 30 November 2026), dengan 23 item yang dibeli minimal dua kali. Hanya 33 baris data asli UMKM, sisanya *dummy*. Hasil ini **contoh perhitungan**, bukan dasar keputusan nyata.

| Kode | Kriteria | Cara menghitung | Jenis |
|---|---|---|---|
| C1 | Kenaikan harga (%) | Harga terakhir dibanding harga pertama; penurunan dianggap 0 | *Benefit* (makin besar makin prioritas) |
| C2 | Total pengeluaran (Rp) | Jumlah subtotal | *Benefit* |
| C3 | Frekuensi beli | Jumlah baris pembelian | *Benefit* |

### 5.1 Bobot dengan AHP

Perbandingan berpasangan berikut adalah **usulan tim** sebagai simulasi analisis.

| | C1 | C2 | C3 | Bobot |
|---|---|---|---|---|
| C1 | 1 | 2 | 3 | 0,540 |
| C2 | 1/2 | 1 | 2 | 0,297 |
| C3 | 1/3 | 1/2 | 1 | 0,163 |

Bobot dihitung dengan rata-rata geometrik. λ maks = 3,009; CI = 0,0046; CR = 0,008. Karena CR di bawah 0,1, penilaian dianggap konsisten.

### 5.2 SAW

Normalisasi *benefit*: nilai dibagi nilai tertinggi (C1 = 476,19; C2 = 47.117.000; C3 = 59). Skor = jumlah (bobot × nilai normalisasi).

| Item | C1 (%) | C2 (Rp) | C3 | Skor SAW | Peringkat |
|---|---|---|---|---|---|
| Kelapa Parut & Bumbu Dapur | 476,19 | 3.358.000 | 18 | 0,611 | 1 |
| Telur Ayam Ras (piring) | 18,28 | 47.117.000 | 58 | 0,478 | 2 |
| Tahu Bakso Frozen | 150,00 | 17.940.000 | 19 | 0,336 | 3 |
| Tepung Terigu Segitiga Biru 1kg | 0 | 22.707.500 | 59 | 0,307 | 4 |
| Gula Pasir Putih 1kg | 0 | 20.067.500 | 55 | 0,279 | 5 |

### 5.3 TOPSIS (pembanding)

Matriks dinormalisasi dengan akar jumlah kuadrat, dikalikan bobot, lalu dihitung jaraknya ke solusi ideal positif (D+) dan negatif (D−). Skor = D− / (D+ + D−).

| Item | Skor TOPSIS | Peringkat TOPSIS | Peringkat SAW |
|---|---|---|---|
| Kelapa Parut & Bumbu Dapur | 0,719 | 1 | 1 |
| Tahu Bakso Frozen | 0,322 | 2 | 3 |
| Telur Ayam Ras (piring) | 0,304 | 3 | 2 |
| Tepung Terigu Segitiga Biru 1kg | 0,177 | 4 | 4 |
| Gula Pasir Putih 1kg | 0,160 | 5 | 5 |

### 5.4 Membaca hasil

Kenaikan 476% (Rp42.000 menjadi Rp242.000) dan 150% (Rp230.000 menjadi Rp575.000) **tidak wajar sebagai kenaikan harga**. Kemungkinan satuan atau jumlah barangnya berbeda antarnota. Tindakannya adalah **memeriksa nota**, belum mengganti pemasok. Ini sebabnya keputusan tetap perlu diperiksa manusia.

## 6. Logika Fuzzy

Contoh untuk tingkat kenaikan harga:

| Himpunan | Keanggotaan penuh | Rentang peralihan | Nilai prioritas |
|---|---|---|---|
| Rendah | 0% | turun dari 0% sampai 10% | 0 |
| Sedang | 15% | naik 5% sampai 15%, turun 15% sampai 25% | 50 |
| Tinggi | 30% ke atas | naik 15% sampai 30% | 100 |

Telur naik 18,28%: Sedang = (25 − 18,28) / 10 = 0,672 dan Tinggi = (18,28 − 15) / 15 = 0,219.

Skor = (0,672 × 50 + 0,219 × 100) / (0,672 + 0,219) = **62,3** (metode Sugeno). Artinya prioritasnya di atas sedang.

## 7. Peramalan

Model memprediksi nominal transaksi dari waktu, kategori, dan rata-rata sebelumnya. Data dibagi 80% latih dan 20% uji berurutan waktu.

| Model | MAE (Rp) | RMSE (Rp) | R² |
|---|---|---|---|
| Linear Regression | 416.977 | 563.331 | 0,008 |
| Random Forest | 479.981 | 648.144 | −0,313 |

Linear Regression dipilih, tetapi R² mendekati 0 berarti model hampir tidak lebih baik daripada menebak rata-rata. **Prediksi ini belum layak menjadi dasar keputusan.**

## 8. Prototipe dan Evaluasi

Prototipe SPK adalah dashboard Owner: ringkasan pengeluaran, tren, pantauan harga, dan anomali.

| Uji | Target | Hasil |
|---|---|---|
| Pemilik dapat menemukan item yang harganya naik | Tanpa bantuan | Berhasil & dipahami |
| Pemilik dapat menjelaskan tindakan yang dipilih | Sesuai tabel keputusan | Sesuai (memeriksa nota/data sebelum mengganti pemasok) |
| Masukan Pemilik soal bobot kriteria | Disetujui atau direvisi | Siap dikonfirmasi pada demo 18 Desember 2026 |