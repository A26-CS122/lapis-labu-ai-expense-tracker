# Business Problem — UMKM Lapis Labu Samarinda

## 1. Latar Belakang

Lapis Labu Samarinda merupakan UMKM yang bergerak di bidang kuliner dan memproduksi berbagai olahan berbahan dasar labu kuning. Dalam menjalankan kegiatan operasionalnya, UMKM melakukan pembelian berbagai kebutuhan, seperti bahan baku, kemasan, dan perlengkapan operasional lainnya.

Pencatatan pengeluaran operasional menjadi bagian penting dalam pengelolaan keuangan UMKM. Namun, pencatatan yang belum sepenuhnya terdigitalisasi dapat menyulitkan pemilik dalam memantau pengeluaran secara berkala, mengidentifikasi kategori pengeluaran terbesar, serta mengetahui perubahan harga bahan baku.

Melalui pemanfaatan data dan teknologi analisis, proyek ini bertujuan membantu UMKM Lapis Labu Samarinda memperoleh informasi pengeluaran yang lebih terstruktur dan mudah dipahami.

## 2. Permasalahan Bisnis

Permasalahan yang menjadi fokus dalam proyek ini meliputi:

1. Belum optimalnya pemantauan distribusi pengeluaran berdasarkan kategori operasional.
2. Belum tersedianya informasi yang mudah dipahami mengenai pola pengeluaran mingguan dan harian.
3. Perlunya identifikasi transaksi dengan nominal pengeluaran yang tidak biasa sebagai bahan evaluasi.
4. Perlunya pemantauan perubahan harga bahan baku untuk membantu pemilik mengantisipasi kenaikan biaya pembelian.

## 3. Tujuan Analisis Data

Analisis data dilakukan untuk:

- Mengidentifikasi kategori pengeluaran operasional dengan nominal dan persentase terbesar.
- Mengetahui pola perubahan pengeluaran berdasarkan periode mingguan dan hari.
- Mengidentifikasi pengeluaran yang berpotensi menjadi anomali.
- Menganalisis kecenderungan perubahan harga bahan baku.
- Menyediakan informasi pendukung bagi pemilik dalam melakukan evaluasi dan pengambilan keputusan operasional.

## 4. Pertanyaan Bisnis

### 4.1 Analisis Kategori Pengeluaran

**Pertanyaan:**

Kategori pengeluaran operasional mana (Bahan Baku, Kemasan, Operasional, atau Lainnya) yang memiliki persentase dan total nominal rupiah tertinggi selama periode Agustus–November 2026?

**Tujuan:**

Mengetahui kategori pengeluaran yang paling banyak menyerap anggaran operasional sehingga pemilik dapat menentukan prioritas evaluasi dan efisiensi biaya.

**Rencana Analisis:**

- Mengelompokkan transaksi berdasarkan kategori pengeluaran.
- Menghitung total nominal pengeluaran setiap kategori.
- Menghitung persentase kontribusi setiap kategori terhadap keseluruhan pengeluaran.
- Menampilkan hasil dalam bentuk bar chart.

### 4.2 Analisis Tren Pengeluaran

**Pertanyaan:**

Bagaimana perubahan total pengeluaran operasional Lapis Labu tiap minggu dan hari apa dalam seminggu yang mencatat rata-rata nominal pengeluaran tertinggi selama periode Agustus–November 2026?

**Tujuan:**

Mengetahui pola pengeluaran berdasarkan waktu dan mengidentifikasi periode dengan kebutuhan dana operasional yang relatif tinggi.

**Rencana Analisis:**

- Mengelompokkan pengeluaran berdasarkan periode mingguan.
- Menghitung total pengeluaran setiap minggu.
- Mengelompokkan pengeluaran berdasarkan nama hari.
- Menghitung rata-rata pengeluaran setiap hari.
- Menampilkan tren mingguan menggunakan line chart dan rata-rata harian menggunakan bar chart.

### 4.3 Analisis Anomali Pengeluaran

**Pertanyaan:**

Transaksi pengeluaran operasional mana yang memiliki nominal tidak biasa dibandingkan pola pengeluaran pada umumnya?

**Tujuan:**

Membantu pemilik mengidentifikasi transaksi yang memerlukan pemeriksaan lebih lanjut, terutama apabila terdapat pengeluaran dengan nominal jauh lebih tinggi dibandingkan pola normal.

**Rencana Analisis:**

- Mengelompokkan data pengeluaran berdasarkan kebutuhan analisis.
- Menghitung rata-rata dan standar deviasi nominal pengeluaran.
- Menggunakan metode Z-Score untuk mengidentifikasi nilai yang menyimpang.
- Menggunakan ambang batas Mean + 2 Standard Deviation untuk menandai pengeluaran tinggi yang perlu ditinjau.
- Menampilkan hasil identifikasi dalam bentuk peringatan atau daftar transaksi.

**Catatan:**

Hasil deteksi anomali merupakan indikator awal untuk pemeriksaan, bukan bukti bahwa transaksi tersebut salah atau tidak wajar.

### 4.4 Analisis Tren Harga Bahan Baku

**Pertanyaan:**

Bagaimana kecenderungan perubahan harga bahan baku utama selama periode Agustus–November 2026?

**Tujuan:**

Membantu pemilik memantau perubahan harga bahan baku yang berpotensi memengaruhi biaya operasional produksi.

**Rencana Analisis:**

- Mengidentifikasi produk yang termasuk kategori Bahan Baku.
- Mengelompokkan data berdasarkan nama barang dan tanggal transaksi.
- Mengamati perubahan harga satuan dari waktu ke waktu.
- Mengembangkan model prediksi menggunakan Linear Regression.
- Membandingkan performa Linear Regression dan Random Forest menggunakan MAE, RMSE, dan R².
- Menampilkan perubahan harga dan kecenderungan tren melalui line chart serta sparkline.

**Catatan:**

Prediksi harga merupakan estimasi berdasarkan pola historis pada dataset, bukan jaminan harga pembelian di masa mendatang.

## 5. Sumber dan Profil Data

Analisis menggunakan dataset gabungan yang terdiri dari:

### 5.1 Data Primer UMKM

Data primer berasal dari dokumentasi nota pengeluaran operasional UMKM Lapis Labu Samarinda.

Data ini digunakan sebagai representasi transaksi aktual yang diperoleh dari UMKM.

### 5.2 Data Dummy Terskenario

Data dummy merupakan data tambahan yang disusun untuk melengkapi kebutuhan dataset dan mendukung proses eksplorasi serta pengembangan model.

Data dummy tidak dapat dianggap sebagai transaksi aktual UMKM. Oleh karena itu, asal data perlu diperhatikan ketika melakukan analisis dan menyusun kesimpulan.

### 5.3 Periode Data

Periode analisis yang ditetapkan dalam proyek adalah Agustus–November 2026.

Informasi mengenai struktur kolom, definisi variabel, tipe data, dan sumber data dijelaskan lebih lanjut dalam [`data_dictionary.md`](./data_dictionary.md).

## 6. Rencana Implementasi Hasil Analisis

Hasil analisis data direncanakan untuk diintegrasikan ke dalam dashboard interaktif menggunakan Streamlit.

| Hasil Analisis | Rencana Implementasi |
|---|---|
| Analisis kategori pengeluaran | Bar chart komposisi pengeluaran berdasarkan kategori |
| Analisis tren mingguan | Line chart total pengeluaran setiap minggu |
| Analisis rata-rata harian | Bar chart rata-rata pengeluaran berdasarkan hari |
| Deteksi anomali | Peringatan transaksi dengan nominal tidak biasa |
| Tren harga bahan baku | Sparkline dan line chart perubahan harga |
| Prediksi harga bahan baku | Estimasi tren harga menggunakan model Machine Learning |

Dashboard diharapkan dapat membantu pemilik memperoleh gambaran kondisi pengeluaran operasional secara lebih informatif dan mendukung pengambilan keputusan berbasis data.

## 7. Batasan Analisis

Beberapa batasan yang perlu diperhatikan:

1. Analisis dibatasi pada data pengeluaran operasional UMKM.
2. Periode analisis mengikuti ketersediaan dataset, yaitu Agustus–November 2026.
3. Data dummy digunakan sebagai data pendukung dan harus dibedakan dari data primer UMKM.
4. Hasil analisis bergantung pada kelengkapan, konsistensi, dan kualitas data yang tersedia.
5. Hasil prediksi Machine Learning merupakan estimasi dan memiliki keterbatasan, terutama apabila jumlah data historis aktual masih terbatas.
6. Transaksi yang terdeteksi sebagai anomali tetap memerlukan pemeriksaan lebih lanjut sebelum dinyatakan sebagai transaksi tidak wajar.