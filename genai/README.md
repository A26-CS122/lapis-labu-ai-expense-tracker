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
| `GET /docs` | Swagger UI (OpenAPI) | Dokumentasi API interaktif di [Swagger UI Produksi](https://fastapi-ai-production-lapislabu.up.railway.app/docs) |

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

Dataset dari tim Data Science (`1.000` baris transaksi) tidak seimbang. Jumlah barisnya per kategori:

| Kategori | Jumlah baris | Persentase baris |
|---|---|---|
| `Bahan Baku` | 600 | 60,0% |
| `Kemasan` | 187 | 18,7% |
| `Operasional` | 144 | 14,4% |
| `Lainnya` | 69 | 6,9% |

Catatan: angka 67% / 18% / 10% / 5% pada dokumen Data Science adalah porsi **nominal rupiah**, bukan jumlah baris. Untuk model klasifikasi yang dihitung adalah jumlah baris.

Karena dataset hanya berisi **55 nama barang unik** (34 `Bahan Baku`, 10 `Kemasan`, 6 `Operasional`, 5 `Lainnya`), ketidakseimbangan juga terlihat pada nama barang uniknya.

- **Penanganan yang diterapkan:**
  1. `class_weight="balanced"` pada `LinearSVC` agar kelas kecil (`Lainnya`, `Operasional`) mendapat bobot lebih besar saat pelatihan.
  2. Proteksi OOV pada tahap inferensi di `app/main.py`: barang dengan kata yang tidak dikenali model dikembalikan ke `Lainnya`, bukan dipaksa ke `Bahan Baku`.
- **Hasil penanganan:** pada data uji yang kecil (11 nama barang unik), hasil dengan dan tanpa `class_weight` sama (lihat tabel perbandingan di bawah), jadi pengaruhnya belum terlihat jelas. Penambahan data barang baru (terutama kelas kecil) tetap menjadi langkah utama.

## Perbandingan Model Klasifikasi & Sumber Data

### Perbandingan Model

Evaluasi dilakukan dengan **TF-IDF Vectorizer** (`ngram_range=(1, 2)`) dan *preprocessing* teks (`clean_text`) yang sama untuk semua model, dengan metrik **Accuracy** dan **F1-Score**.

Cara pembagian data: nama barang dibuat unik terlebih dahulu (44 latih, 11 uji, pembagian `stratify` per kategori, `random_state=42`). Hal ini dilakukan karena barang yang sama muncul berulang di dataset; kalau data dibagi per baris, nama barang yang sama masuk ke data latih sekaligus data uji dan akurasi menjadi terlalu tinggi (sekitar 99,5% untuk semua model).

| Model / Konfigurasi | Accuracy | F1-Score (Macro) | F1-Score (Weighted) | Catatan |
|---|---|---|---|---|
| **TF-IDF + LinearSVC (`class_weight="balanced"`) (Terpilih)** | 72,73% | 0,3725 | 0,6453 | Disimpan ke `models/model_klasifikasi_pengeluaran.joblib` |
| TF-IDF + LinearSVC (tanpa `class_weight`) | 72,73% | 0,3725 | 0,6453 | Konfigurasi pembanding, hasil sama pada data uji ini |
| TF-IDF + MultinomialNB | 63,64% | 0,1944 | 0,4949 | Model pembanding |

**Alasan pemilihan model terbaik:** `LinearSVC` memiliki Accuracy lebih tinggi (72,73% vs 63,64%) dan F1-Score Macro hampir dua kali lipat (0,3725 vs 0,1944) dibanding `MultinomialNB`. F1 Macro yang lebih tinggi berarti `LinearSVC` lebih baik dalam mengenali kategori kecil, bukan hanya `Bahan Baku`. `class_weight="balanced"` tetap dipakai karena data memang tidak seimbang.

**Keterbatasan:** data uji hanya 11 nama barang sehingga angka di atas masih kasar. Model akan membaik saat daftar barang yang dikenal bertambah.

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

Dokumentasi interaktif Swagger UI dapat diakses di [https://fastapi-ai-production-lapislabu.up.railway.app/docs](https://fastapi-ai-production-lapislabu.up.railway.app/docs) (atau `http://localhost:8000/docs` saat dijalankan lokal).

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
| 8 | Menyediakan dokumentasi API interaktif (Swagger / OpenAPI) | ✅ | Swagger UI aktif di [https://fastapi-ai-production-lapislabu.up.railway.app/docs](https://fastapi-ai-production-lapislabu.up.railway.app/docs) |
| 9 | Memeriksa keseimbangan kelas dataset & menjelaskan penanganannya | ✅ | Bagian **Pemeriksaan Keseimbangan Kelas Dataset** dan proteksi OOV pada `prediksi_satu_teks()` |

## Dokumentasi Lain

| Dokumen | Penjelasan |
|---|---|
| [Swagger UI (Live API)](https://fastapi-ai-production-lapislabu.up.railway.app/docs) | Dokumentasi interaktif OpenAPI FastAPI untuk menguji endpoint secara langsung |
| [API Contract](https://github.com/A26-CS122/lapis-labu-ai-expense-tracker/blob/main/backend/docs/api-contract.md) | Kontrak endpoint antara Back-End Express dan Front-End |
| [Cara Menjalankan Layanan AI](https://github.com/A26-CS122/lapis-labu-ai-expense-tracker/blob/main/backend/docs/cara-menjalankan-layanan-ai.md) | Panduan menyalakan layanan Gen AI dan menghubungkannya ke Back-End |
| [Kesepakatan Data](https://github.com/A26-CS122/lapis-labu-ai-expense-tracker/blob/main/data-science/docs/kesepakatan_data.md) | Kesepakatan skema database dan format label kategori antar-tim |