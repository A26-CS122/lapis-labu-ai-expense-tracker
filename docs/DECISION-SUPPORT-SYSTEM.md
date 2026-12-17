# Sistem Pendukung Keputusan — SI Lapis Labu

> Status dokumen: draf pemetaan akademik. Dokumen ini membedakan sistem informasi operasional, analitik data, model AI/ML, dan metode SPK klasik. OCR, EDA, klasifikasi, dan dashboard tidak otomatis berarti SAW/AHP/TOPSIS/fuzzy/forecasting telah diterapkan.

## 1. Konsep, Komponen, dan Arsitektur SPK

Sistem SI Lapis Labu bertujuan membantu pemilik UMKM memperoleh informasi pengeluaran yang lebih terstruktur. Data transaksi dan hasil pemrosesan nota dapat disajikan dalam laporan/dashboard untuk mendukung evaluasi biaya operasional. Keputusan akhir tetap dilakukan oleh Pemilik.

Komponen yang dapat dipetakan:

| Komponen SPK | Komponen proyek | Fungsi |
|---|---|---|
| Data | Data transaksi pengeluaran, metadata nota, kategori, tanggal, nominal | Menyediakan data yang akan dianalisis |
| Model | OCR/ekstraksi nota, klasifikasi kategori, agregasi dan analisis data jika terimplementasi | Mengolah data menjadi informasi |
| Antarmuka | Aplikasi web dan dashboard Streamlit jika terhubung ke data aktual | Menampilkan informasi kepada Admin/Owner |
| Pengguna | Admin Operasional dan Pemilik | Memasukkan, memeriksa, dan menggunakan informasi |

Pemetaan komponen di atas perlu diverifikasi terhadap alur implementasi final. Sistem pencatatan transaksi merupakan sistem operasional; kemampuan mendukung keputusan muncul ketika data diolah dan disajikan untuk mengevaluasi alternatif/tindakan.

## 2. Proses Pengambilan Keputusan

Contoh proses keputusan yang relevan bagi Pemilik:
1. **Identifikasi masalah:** mengetahui kategori atau periode pengeluaran yang meningkat.
2. **Pengumpulan data:** menggunakan transaksi yang tercatat dan nota pendukung.
3. **Pengolahan:** membersihkan data, memastikan tanggal/nominal/kategori, dan mengagregasikan transaksi.
4. **Analisis:** membandingkan pengeluaran antarperiode atau antarkategori.
5. **Evaluasi tindakan:** meninjau kemungkinan pengendalian biaya atau pemeriksaan transaksi.
6. **Keputusan:** Pemilik menentukan tindak lanjut berdasarkan konteks operasional.
7. **Evaluasi:** melihat data periode berikutnya untuk menilai dampak tindakan.

Tabel dan grafik ringkasan mendukung tahap analisis. Jangan menyebutnya sebagai optimasi keputusan otomatis jika aplikasi tidak menghasilkan rekomendasi/alternatif secara eksplisit.

## 3. Metode Analitik dan Model yang Relevan

### 3.1 OCR dan ekstraksi nota

OCR digunakan untuk mengenali teks pada gambar nota. Hasil ekstraksi dapat mencakup tanggal, nominal, dan teks item sesuai kemampuan model. Hasil perlu diverifikasi pengguna karena kualitas gambar, tata letak nota, dan format teks dapat memengaruhi akurasi.

Bukti yang perlu ditautkan:
- source code layanan OCR/GenAI,
- endpoint yang memanggil layanan,
- contoh input-output,
- dataset uji,
- metrik ekstraksi dan catatan validasi.

### 3.2 Klasifikasi pengeluaran

Klasifikasi ML dapat mengelompokkan transaksi ke kategori seperti bahan baku, kemasan, operasional, dan lainnya, jika model tersebut benar-benar dilatih/digunakan pada aplikasi.

Bukti yang perlu ditautkan:
- notebook pelatihan,
- preprocessing dan fitur,
- pembagian data train/test,
- algoritma/model,
- confusion matrix dan metrik (precision, recall, F1-score/accuracy sesuai konteks),
- file model dan kode inferensi,
- bukti integrasi ke aplikasi.

Jangan menyebut nama algoritma sebelum memeriksa notebook. Klasifikasi kategori adalah tugas prediksi label, bukan metode multi-kriteria SAW/AHP/TOPSIS.

### 3.3 EDA dan visualisasi

EDA digunakan untuk memahami pola data, distribusi pengeluaran, kategori dominan, tren waktu, nilai ekstrem, dan kualitas data. Dashboard dapat menyajikan agregasi harian/mingguan/bulanan serta kategori apabila fitur tersebut benar tersedia.

Bukti yang perlu ditautkan:
- `business_problem.md`,
- `data_dictionary.md`,
- notebook EDA,
- EDA report,
- dashboard Streamlit,
- validasi hasil agregasi terhadap data sumber.

EDA bersifat analisis deskriptif; EDA tidak otomatis merupakan forecasting.

## 4. Metode SPK yang Belum Terbukti

Berdasarkan dokumen konversi dan informasi proyek yang tersedia, belum ada bukti yang cukup bahwa metode berikut diterapkan. Bagian ini sengaja dibuat transparan agar tidak terjadi klaim yang keliru.

| Metode/teknik | Bukti yang wajib ada agar dapat diklaim | Status dari bahan yang tersedia |
|---|---|---|
| Tabel keputusan | Alternatif, kriteria, konsekuensi/nilai tiap alternatif | Belum terverifikasi |
| Pohon keputusan untuk keputusan bisnis | Node keputusan, alternatif, probabilitas/konsekuensi, dan dasar pemodelan | Belum terverifikasi |
| SAW | Matriks keputusan, normalisasi, bobot, nilai preferensi, peringkat | Belum ada bukti |
| AHP | Hierarki, matriks perbandingan berpasangan, bobot prioritas, consistency ratio | Belum ada bukti |
| TOPSIS | Matriks keputusan, normalisasi, bobot, solusi ideal positif/negatif, nilai preferensi | Belum ada bukti |
| Fuzzy logic | Variabel linguistik, fungsi keanggotaan, aturan IF–THEN, inferensi, defuzzifikasi | Belum ada bukti |
| Forecasting | Data runtun waktu, metode peramalan, data uji, metrik seperti MAE/RMSE/MAPE | Belum ada bukti |

Catatan: model Decision Tree untuk klasifikasi machine learning, jika digunakan, tidak otomatis membuktikan penerapan pohon keputusan dalam analisis alternatif bisnis. Perlu dijelaskan tujuan dan prosesnya.

## 5. Evaluasi Prototipe SPK

Dashboard/laporan dapat dievaluasi melalui:
- **Validitas data:** apakah total dashboard sama dengan hasil perhitungan dari data sumber.
- **Fungsionalitas:** apakah filter periode/kategori bekerja sesuai kebutuhan.
- **Keterpahaman:** apakah Pemilik dapat memahami informasi yang ditampilkan.
- **Kegunaan keputusan:** apakah informasi membantu Pemilik mengidentifikasi pengeluaran yang perlu ditinjau.
- **Kinerja model:** untuk OCR/ML, gunakan metrik sesuai tugas dan data uji.

Template evaluasi:

| Aspek | Skenario uji | Hasil aktual | Bukti | Status |
|---|---|---|---|---|
| Akurasi agregasi | Bandingkan total dashboard dengan hitung manual/query sumber | Isi setelah diuji | Screenshot/query/test | Belum diisi |
| Filter periode | Pilih rentang tanggal berbeda | Isi setelah diuji | Screenshot/test | Belum diisi |
| Klasifikasi | Uji sampel transaksi berlabel | Isi setelah diuji | Notebook/evaluation report | Belum diisi |
| OCR | Bandingkan tanggal/nominal hasil ekstraksi dengan nota | Isi setelah diuji | Dataset uji | Belum diisi |
| Kegunaan | Minta pengguna menyelesaikan tugas dan memberi umpan balik | Isi setelah uji pengguna | Form/catatan uji | Belum diisi |

## 6. Bukti Repository yang Perlu Ditautkan

Periksa dan tautkan file aktual:
- `data-science/business_problem.md`
- `data-science/data_dictionary.md`
- `data-science/kesepakatan_data.md`
- notebook EDA dan laporan EDA
- notebook Machine Learning dan evaluasi model
- source code OCR/GenAI
- `data-science/streamlit-app/dashboard.py`
- API/service yang menghubungkan model dengan aplikasi
- dokumentasi skema data dan sumber data

Pastikan path disesuaikan dengan struktur repository terbaru.

## 7. Kesimpulan

SI Lapis Labu memiliki relevansi dengan SPK melalui pengelolaan data pengeluaran, ekstraksi informasi nota, klasifikasi transaksi, analisis deskriptif, dan penyajian dashboard untuk membantu Pemilik mengevaluasi biaya operasional. Namun, CPMK yang secara khusus meminta SAW, AHP, TOPSIS, fuzzy, tabel/pohon keputusan, atau forecasting belum dapat dinyatakan tercapai tanpa bukti metode tersebut. Pemetaan yang jujur perlu membedakan dukungan keputusan berbasis data dari penerapan metode SPK tertentu.
