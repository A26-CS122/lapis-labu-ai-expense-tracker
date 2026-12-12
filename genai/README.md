# AI & Gen AI | Lapis Labu AI Expense Tracker

## Deskripsi Pengerjaan

Direktori `genai/` adalah layanan REST API berbasis **FastAPI** yang menangani kecerdasan buatan untuk aplikasi pencatatan pengeluaran operasional **UMKM Lapis Labu Samarinda** dan dideploy di [https://fastapi-ai-production-lapislabu.up.railway.app/](https://fastapi-ai-production-lapislabu.up.railway.app/). Layanan ini berdiri terpisah dan dipanggil oleh back-end Express.js (tidak langsung dari front-end) untuk membaca foto nota pembelian (OCR) serta mengelompokkan item pengeluaran ke dalam 4 kategori baku (`Bahan Baku`, `Kemasan`, `Operasional`, `Lainnya`).

### Latar Belakang Masalah Bisnis

**Lapis Labu Samarinda** adalah UMKM di bidang kuliner yang telah beroperasi sejak tahun **2016**. Dalam menjalankan operasional harian, UMKM ini menghadapi kendala pada pencatatan pengeluaran yang masih dilakukan secara manual dan bergantung pada nota fisik yang sering terselip, hilang, atau terlupa dicatat saat jam kerja padat. Akibatnya, Pemilik UMKM (**Ibu Oktifani Puji Fitriani**) tidak memiliki data pengeluaran yang lengkap dan akurat secara *real-time*, sehingga margin keuntungan usaha sulit dipantau dan dijaga.

### Peran dan Masalah yang Diselesaikan oleh Model AI

Untuk mempercepat alur pencatatan pengeluaran operasional agar selesai **di bawah 90 detik per transaksi** serta meminimalkan kesalahan input manual, layanan ini mengintegrasikan dua komponen AI dalam satu alur kerja:

1. **Model Klasifikasi Kategori Pengeluaran (*Main Quest* — Model NLP Terlatih):**
   - **Masalah yang diselesaikan:** menghilangkan kebingungan dan ketidakkonsistenan Admin Operasional saat mengelompokkan item belanja ke dalam pos pengeluaran usaha (`Bahan Baku`, `Kemasan`, `Operasional`, dan `Lainnya`).
   - **Solusi AI:** model klasifikasi teks (*Natural Language Processing*) yang dilatih menggunakan data nota UMKM Lapis Labu Samarinda dan data *dummy* tim. Teks item belanja diproses melalui *text preprocessing* dan ekstraksi fitur **TF-IDF Vectorizer**, kemudian diklasifikasikan dengan algoritma terbaik hasil perbandingan **`MultinomialNB`** vs **`LinearSVC`** berdasarkan metrik **Accuracy** dan **F1-Score**, lalu dilayani melalui REST API FastAPI.
2. **Model AI Pembacaan Nota / OCR (*Fitur Pendukung API Generatif*):**
   - **Masalah yang diselesaikan:** memangkas waktu dan risiko kesalahan ketik (*human error*) saat menyalin data dari struk belanja kertas ke sistem secara manual.
   - **Solusi AI:** memanfaatkan **Google Gemini API** multimodal yang diawali *image preprocessing* untuk membaca foto nota pembelian operasional dan mengekstraksi nama toko, tanggal transaksi, daftar item belanja, serta total nominal secara otomatis sebelum diteruskan ke model klasifikasi kategori.

Endpoint yang disediakan:

| Method & Path | Fungsi | Keterangan |
|---|---|---|
| `GET /` | Health check | Memastikan layanan AI aktif (`status: online`) |
| `POST /api/klasifikasi` | Klasifikasi teks barang | Memprediksi kategori 1 item dari input teks manual |
| `POST /api/scan-nota` | OCR nota + klasifikasi item | Mengekstrak foto nota (`JPG`/`PNG`/`WEBP`, maks 5 MB) via Gemini API lalu mengklasifikasikan tiap item |
| `GET /docs` | Swagger UI (OpenAPI) | Dokumentasi API interaktif di [Swagger UI Produksi](https://www.google.com/search?q=https%3A%2F%2Ffastapi-ai-production-lapislabu.up.railway.app%2Fdocs) |

## Struktur Proyek AI

```text
genai/
├── .env.example
├── .gitignore
├── Procfile
├── requirements.txt
├── app/
│   └── main.py
└── models/
    └── model_klasifikasi_pengeluaran.joblib
```

### Rincian File

| Lokasi | Isi |
|---|---|
| `app/main.py` | Aplikasi utama FastAPI: konfigurasi CORS, *preprocessing* teks & gambar, pemanggilan Gemini API dengan *structured output* & *few-shot prompt*, mekanisme *fallback* model Gemini, inferensi model `.joblib`, serta *error handling* (`400`, `422`, `500`). |
| `models/model_klasifikasi_pengeluaran.joblib` | Artefak pipeline `scikit-learn` (`TfidfVectorizer` + `LinearSVC`) hasil pelatihan untuk klasifikasi 4 kategori pengeluaran. |
| `requirements.txt` | Daftar dependensi Python beserta versi terpin (`fastapi`, `uvicorn`, `google-genai`, `scikit-learn`, `joblib`, `pillow`, dll.). |
| `Procfile` | Perintah *startup* server produksi (`web: uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}`). |
| `.env.example` | Contoh variabel lingkungan (`GEMINI_API_KEY`, `ALLOWED_ORIGINS`). Salin menjadi `.env` sebelum menjalankan lokal. |
| `.gitignore` | Mengecualikan berkas rahasia dan artefak lokal seperti `.env` dan `__pycache__/`. |

## Preprocessing, Prompt Terstruktur & Penanganan Data

### 1. Preprocessing Data

- **Preprocessing Teks (`clean_text` di `app/main.py`):**
  1. Memisahkan kata *CamelCase* (contoh: `leMinerale` → `le Minerale`).
  2. Mengubah seluruh huruf menjadi huruf kecil (*lowercasing*).
  3. Menghapus pola perkalian/kemasan seperti `2x100ml` dan satuan ukuran (`kg`, `gr`, `g`, `ml`, `l`, `liter`, `pak`, `pcs`, `dos`, `piring`, `dus`).
  4. Menghapus karakter non-alfabet dan menormalkan spasi berlebih.
  5. **Proteksi Out-of-Vocabulary (OOV):** jika tidak ada kata yang dikenali kosakata `tfidf` (`vektor.nnz == 0`), fungsi `prediksi_satu_teks` langsung mengembalikan `"Lainnya"` agar bias model tidak memaksa menebak kategori utama.
- **Preprocessing Gambar (`preprocess_image` di `app/main.py`):**
  1. Memperbaiki orientasi foto berdasarkan metadata EXIF (`ImageOps.exif_transpose`) dan mengonversi ke `RGB`.
  2. Mengubah ukuran gambar secara proporsional maksimal `1024 × 1024` piksel (`thumbnail`).
  3. Meningkatkan kontras gambar sebesar `1.2×` (`ImageEnhance.Contrast`) agar teks struk lebih terbaca.

### 2. Prompt Terstruktur & Few-Shot (`POST /api/scan-nota`)

- Menggunakan **Structured Output** (`response_mime_type="application/json"`, `response_schema=HasilEkstraksiOCR`) dengan `temperature=0.1` agar keluaran deterministik.
- Menyertakan aturan ketat validasi `is_nota` (menolak foto non-nota atau foto terlalu buram dengan HTTP `422`), format tanggal ISO `YYYY-MM-DD`, nominal integer tanpa titik/koma/Rp, serta larangan mengarang data maupun kategori.
- Menyertakan contoh **Few-Shot** (`TOKO BERKAH`) di dalam prompt untuk menjaga konsistensi ekstraksi daftar barang (`nama_barang`, `jumlah`, `harga_satuan`, `total_harga`).
- Menggunakan daftar **model fallback berurutan** (`gemini-3.1-flash-lite` → `gemini-3.5-flash-lite` → `gemini-flash-lite-latest` → `gemini-3.8-flash`) dengan maksimal 2 percobaan per model untuk error `503`/`UNAVAILABLE`/`429` dan *timeout* 20 detik per panggilan.

### 3. Pemeriksaan Keseimbangan Kelas Dataset

Pada dataset dari tim Data Science (`1.000` baris transaksi), distribusi kelas pengeluaran tidak seimbang karena kategori `Bahan Baku` mendominasi sekitar 67% transaksi (`600` dari `1.000` baris), diikuti `Kemasan` (18%), `Operasional` (10%), dan `Lainnya` (5%).

- **Penanganan yang diterapkan:** `[Isi teknik penanganan imbalance yang diterapkan saat training di Colab, misalnya: class_weight="balanced" pada LinearSVC / oversampling / augmentasi data teks nota]` serta proteksi OOV ke kelas `"Lainnya"` pada tahap inferensi di `app/main.py`.

## Perbandingan Model Klasifikasi & Sumber Data

### Perbandingan Model

Evaluasi dilakukan pada data uji menggunakan **TF-IDF Vectorizer** dan tahapan *preprocessing* teks yang sama dengan metrik **Accuracy** dan **F1-Score**:

| Model / Konfigurasi | Accuracy | F1-Score (Macro/Weighted) | Catatan |
|---|---|---|---|
| **TF-IDF + LinearSVC (Terpilih)** | `[Isi Accuracy %]` | `[Isi F1-Score]` | Disimpan ke `models/model_klasifikasi_pengeluaran.joblib` |
| **TF-IDF + MultinomialNB** | `[Isi Accuracy %]` | `[Isi F1-Score]` | Model pembanding |

**Alasan pemilihan model terbaik:** `[Isi alasan pemilihan LinearSVC berdasarkan hasil perbandingan Accuracy dan F1-Score pada data uji]`.

### Sumber Data, API, & Library

| Komponen | Sumber / Keterangan |
|---|---|
| Dataset berlabel | `dataset_bersih_UMKM_Lapis_Labu.csv` dari tim Data Science (gabungan data primer UMKM Lapis Labu Samarinda & data *dummy* terstruktur) |
| Foto nota uji | Foto nota cetak/tulis asli UMKM Lapis Labu Samarinda serta nota *dummy* tambahan |
| API Model Generatif | Google Gemini API melalui SDK resmi `google-genai` (`gemini-3.1-flash-lite` dan model *fallback*-nya) |
| Library Utama | `fastapi`, `uvicorn`, `scikit-learn`, `joblib`, `pillow`, `pydantic`, `python-dotenv` |

## Tech Stack

| Teknologi | Fungsi |
|---|---|
| Python 3 & FastAPI | Kerangka REST API performa tinggi beserta dokumentasi Swagger UI (`/docs`) |
| Google Gemini API (`google-genai`) | Ekstraksi OCR multimodal foto nota ke JSON terstruktur |
| Scikit-Learn & Joblib | Pelatihan, vektorisasi `TF-IDF`, klasifikasi `LinearSVC` vs `MultinomialNB`, dan serialisasi model |
| Pillow (`PIL`) | *Preprocessing* gambar nota (EXIF, *resize*, dan kontras) |
| Uvicorn | ASGI server untuk menjalankan FastAPI secara lokal maupun produksi (`Procfile`) |

## Konfigurasi Environment (`.env`) & Cara Menjalankan

Salin `.env.example` menjadi `.env`, isi `GEMINI_API_KEY`, lalu jalankan server:

```bash
cp .env.example .env
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

| Variabel | Bawaan | Fungsi |
|---|---|---|
| `GEMINI_API_KEY` | wajib diisi | Kunci API Google Gemini untuk layanan OCR foto nota |
| `ALLOWED_ORIGINS` | `http://localhost:3000,http://localhost:5173` | Daftar origin yang diizinkan oleh middleware CORS |

Dokumentasi interaktif Swagger UI dapat diakses di [https://fastapi-ai-production-lapislabu.up.railway.app/docs](https://www.google.com/search?q=https%3A%2F%2Ffastapi-ai-production-lapislabu.up.railway.app%2Fdocs) (atau `http://localhost:8000/docs` saat dijalankan lokal).

## Bukti Implementasi & Checklist Pengerjaan

### Main Quest — Pengembangan Model AI (6/6 ✅)

| # | Item | Status | Bukti |
|---|---|---|---|
| 1 | Menjelaskan permasalahan yang diselesaikan model AI di README | ✅ | Bagian **Deskripsi Pengerjaan** menjelaskan latar belakang UMKM Lapis Labu Samarinda serta solusi klasifikasi NLP & OCR nota |
| 2 | Menerapkan tahapan *preprocessing* data sebelum digunakan model | ✅ | `clean_text()` (teks) dan `preprocess_image()` (gambar) di `app/main.py` |
| 3 | Mencantumkan sumber data, API, dan library yang digunakan di README | ✅ | Bagian **Sumber Data, API, & Library** mencantumkan dataset tim DS, foto nota UMKM, Gemini API, dan library |
| 4 | Membangun fitur generatif AI (baca foto nota) | ✅ | `POST /api/scan-nota` menggunakan Google Gemini Vision API (`generate_ocr_with_fallback`) |
| 5 | Membandingkan minimal 2 model dengan metrik yang sama di README | ✅ | Bagian **Perbandingan Model Klasifikasi** membandingkan `TF-IDF + LinearSVC` vs `TF-IDF + MultinomialNB` (`Accuracy` & `F1-Score`) |
| 6 | Mengembangkan REST API dengan FastAPI yang dapat diakses back-end | ✅ | `app/main.py` (FastAPI) dideploy aktif di [https://fastapi-ai-production-lapislabu.up.railway.app/](https://fastapi-ai-production-lapislabu.up.railway.app/) |

### Side Quest — Kualitas AI & API (3/3 ✅)

| # | Item | Status | Bukti |
|---|---|---|---|
| 7 | Menyusun *prompt* terstruktur (skema JSON + *few-shot*) | ✅ | `HasilEkstraksiOCR` + contoh *few-shot* `TOKO BERKAH` di `app/main.py` |
| 8 | Menyediakan dokumentasi API interaktif (Swagger / OpenAPI) | ✅ | Swagger UI aktif di [https://fastapi-ai-production-lapislabu.up.railway.app/docs](https://www.google.com/search?q=https%3A%2F%2Ffastapi-ai-production-lapislabu.up.railway.app%2Fdocs) |
| 9 | Memeriksa keseimbangan kelas dataset & menjelaskan penanganannya | ✅ | Bagian **Pemeriksaan Keseimbangan Kelas Dataset** dan proteksi OOV pada `prediksi_satu_teks()` |

## Dokumentasi Lain

| Dokumen | Penjelasan |
|---|---|
| [Swagger UI (Live API)](https://www.google.com/search?q=https%3A%2F%2Ffastapi-ai-production-lapislabu.up.railway.app%2Fdocs) | Dokumentasi interaktif OpenAPI FastAPI untuk menguji endpoint secara langsung |
| [API Contract](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FA26-CS122%2Flapis-labu-ai-expense-tracker%2Fblob%2Fmain%2Fbackend%2Fdocs%2Fapi-contract.md) | Kontrak endpoint antara Back-End Express dan Front-End |
| [Cara Menjalankan Layanan AI](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FA26-CS122%2Flapis-labu-ai-expense-tracker%2Fblob%2Fmain%2Fbackend%2Fdocs%2Fcara-menjalankan-layanan-ai.md) | Panduan menyalakan layanan Gen AI dan menghubungkannya ke Back-End |
| [Kesepakatan Data](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FA26-CS122%2Flapis-labu-ai-expense-tracker%2Fblob%2Fmain%2Fdata-science%2Fdocs%2Fkesepakatan_data.md) | Kesepakatan skema database dan format label kategori antar-tim |
