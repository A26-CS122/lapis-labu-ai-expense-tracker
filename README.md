# lapis-labu-ai-expense-tracker (AI Service)
AI-Based Operational Expense Recording Web Application for Lapis Labu Samarinda — Tim A26-CS122

Layanan REST API berbasis **FastAPI** untuk pembacaan nota pembelian (OCR) menggunakan **Gemini API** serta klasifikasi otomatis kategori pengeluaran menggunakan model *Machine Learning* terlatih (`model_klasifikasi_pengeluaran.joblib`).

## Cara Menjalankan di Lokal

1. Pastikan file `model_klasifikasi_pengeluaran.joblib` sudah diletakkan di dalam folder ini.
2. Buka file `.env` dan isi `GEMINI_API_KEY` dengan API Key asli dari Google AI Studio.
3. Buat virtual environment dan instal dependensi:
   ```bash
   python -m venv venv
   venv\Scripts\activate
   pip install -r requirements.txt
   ```
4. Jalankan server FastAPI:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
5. Buka `http://127.0.0.1:8000/docs` di browser untuk menguji endpoint `/api/scan-nota` dan `/api/klasifikasi`.
