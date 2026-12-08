# lapis-labu-ai-expense-tracker (AI Service)
AI-Based Operational Expense Recording Web Application for Lapis Labu Samarinda — Tim A26-CS122

## 1. Permasalahan yang Diselesaikan oleh Model AI

### A. Latar Belakang Masalah Bisnis
**Lapis Labu Samarinda** adalah UMKM di bidang kuliner yang telah beroperasi sejak tahun 2016. Dalam menjalankan operasional harian, UMKM ini menghadapi kendala utama pada pengelolaan keuangan karena pencatatan pengeluaran masih dilakukan secara manual dan bergantung pada nota pembelian fisik yang sering terselip atau hilang, serta kerap terlupa dicatat saat jam kerja sedang padat. Akibatnya, Pemilik UMKM (Ibu Oktifani Puji Fitriani) tidak memiliki data pengeluaran yang lengkap dan akurat secara *real-time*, sehingga margin keuntungan usaha sulit dipantau dan dijaga.

### B. Peran dan Masalah yang Diselesaikan oleh Model AI
Untuk mempercepat alur pencatatan pengeluaran operasional agar selesai di bawah 90 detik per transaksi serta meminimalkan kesalahan input manual, sistem mengintegrasikan dua komponen AI yang saling terhubung dalam satu alur kerja:

a. **Model Klasifikasi Kategori Pengeluaran (*Main Quest* — Model NLP Terlatih):**
   * **Masalah yang diselesaikan:** Menghilangkan kebingungan dan ketidakkonsistenan Admin Operasional saat mengelompokkan setiap transaksi ke dalam pos pengeluaran usaha (*Bahan Baku*, *Kemasan*, *Operasional*, dan *Lainnya*).
   * **Solusi AI:** Model *Machine Learning* klasifikasi teks (*Natural Language Processing*) yang dilatih secara mandiri menggunakan data nota UMKM Lapis Labu Samarinda dan data *dummy* tim. Teks item belanja diproses melalui tahapan *text preprocessing* dan ekstraksi fitur **TF-IDF Vectorizer**, kemudian diklasifikasikan menggunakan algoritma terbaik hasil perbandingan dua model (**`MultinomialNB`** vs **`LinearSVC`**) berdasarkan metrik **Accuracy** dan **F1-Score**, lalu dilayani melalui **REST API (FastAPI)** agar terintegrasi langsung dengan aplikasi web.

b. **Model AI Pembacaan Nota / OCR (*Fitur Pendukung API Generatif*):**
   * **Masalah yang diselesaikan:** Memangkas waktu dan risiko kesalahan ketik (*human error*) saat menyalin data dari struk belanja kertas ke sistem secara manual.
   * **Solusi AI:** Memanfaatkan layanan API model generatif multimodal (Gemini API) yang diawali dengan *image preprocessing* untuk membaca foto nota pembelian operasional dan mengekstraksi informasi teks item belanja, tanggal transaksi, serta total nominal secara otomatis sebelum diteruskan ke model klasifikasi kategori.



## 2. Layanan REST API berbasis **FastAPI** untuk pembacaan nota pembelian (OCR) menggunakan **Gemini API** serta klasifikasi otomatis kategori pengeluaran menggunakan model *LinearSVC* (`model_klasifikasi_pengeluaran.joblib`).

## A. Cara Menjalankan di Lokal

a. File `model_klasifikasi_pengeluaran.joblib` sudah ada di `models/`; biarkan di sana. `MODEL_PATH` di `app/main.py` menunjuk ke folder itu lewat `__file__`.
b. Buka file `.env` dan isi `GEMINI_API_KEY` dengan API Key asli dari Google AI Studio.
c. Buat virtual environment dan instal dependensi:
   ```bash
   python -m venv venv
   venv\Scripts\activate
   pip install -r requirements.txt
   ```
d. Jalankan server FastAPI:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
e. Buka `http://127.0.0.1:8000/docs` di browser untuk menguji endpoint `/api/scan-nota` dan `/api/klasifikasi`.
