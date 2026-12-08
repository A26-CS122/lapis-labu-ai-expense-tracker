# Cara menjalankan layanan AI (Gen AI + prediksi DS)

Backend memanggil dua layanan Python terpisah. Keduanya **opsional**: bila tidak hidup,
`/expenses/scan` tetap menyimpan foto (status AI `failed`) dan `/expenses/insights` tetap
memberi kategori, rata-rata, dan rekomendasi (status `tidak_dikonfigurasi`).

Butuh Python **3.12** (`py -3.12`); Python 3.14 belum punya wheel `scikit-learn==1.6.1`.

## 1. Layanan Gen AI (OCR nota + klasifikasi kategori) — port 8000

```bash
cd ai-service
py -3.12 -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env      # lalu isi GEMINI_API_KEY asli dari Google AI Studio
uvicorn app.main:app --port 8000
```

Struktur `ai-service/` mengikuti branch `feature/genai` terbaru: kode di `app/main.py`, model di
`models/`, dokumen di `docs/`. `MODEL_PATH` di `app/main.py` sudah menunjuk `models/` lewat
`__file__`, jadi jalankan selalu dari folder `ai-service/` (bukan dari `app/`).

Uji tanpa key: `POST /api/klasifikasi` tetap jalan (model lokal). `/api/scan-nota` butuh key asli.

## 2. Layanan prediksi DS — port 8001

```bash
cd ds-service
py -3.12 -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --port 8001
```

## 3. Arahkan backend ke keduanya

Di `backend/.env`:

```
AI_SERVICE_URL=http://localhost:8000
AI_TIMEOUT_MS=30000
DS_SERVICE_URL=http://localhost:8001
DS_TIMEOUT_MS=15000
```

Restart `npm run dev` setelah mengubah `.env`. Lalu uji:

- `POST /api/v1/expenses/klasifikasi` `{ "teks_barang": "Gula pasir 5 kg" }` → `kategori_prediksi: "Bahan Baku"`
- `GET /api/v1/expenses/insights?bulan=2026-11` → `prediksi.status: "success"`
- `POST /api/v1/expenses/scan` (form-data `foto`) → `hasil_ai.status: "success"` bila key valid

## Catatan

- `ai-service/` dan `ds-service/` **tidak ikut di repo ini**; keduanya salinan branch tim
  (`feature/genai`, `feature/machine-learning`) yang ditaruh di samping `backend/` untuk uji
  lokal. Kalau tim memperbarui branch-nya, salin ulang berkasnya.
- Model klasifikasi memakai `LinearSVC`; kata di luar kosakata latih dipetakan ke `Lainnya`.
- Model prediksi dilatih per transaksi (bukan per bulan), jadi `prediksi_total` adalah
  penjumlahan prediksi harian sisa periode. `metrik` bersifat in-sample.
