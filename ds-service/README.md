# Layanan Prediksi Pengeluaran (FastAPI)

Salinan dari branch `feature/machine-learning` (notebook
`Proyek_Machine_Learning_UMKM_Lapis_Labu_Samarinda.ipynb`) yang dibungkus menjadi endpoint.

- Model: `model_prediksi_pengeluaran_lapis_labu.joblib` (LinearRegression, target `total_harga`)
- Fitur: `hari`, `bulan`, `kode_kategori`, `rata_pengeluaran_sebelumnya`
- Dipakai oleh `POST /api/v1/expenses/insights` di backend lewat `DS_SERVICE_URL`

## Jalankan

```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --port 8001
```

Lalu di `backend/.env`: `DS_SERVICE_URL=http://localhost:8001`.

## Kontrak

`POST /api/prediksi`

```json
{
  "periode": { "dari": "2026-11-01", "sampai": "2026-11-30" },
  "harian": [{ "tanggal": "2026-11-20", "total": 300000 }],
  "mingguan": [{ "dari": "2026-11-17", "sampai": "2026-11-23", "total": 2100000 }],
  "kategori": [{ "kategori": "Bahan Baku", "total": 900000 }]
}
```

Balasan: `{ "status": "success", "data": { "prediksi_total": 723916, "satuan": "Rp", "model": "LinearRegression", "metrik": { "mae": 426103, "r2": -290.6007, "cakupan": "in-sample data harian yang dikirim", "jumlah_hari_diprediksi": 1 } } }`

Hari yang belum terjadi di periode diprediksi lalu dijumlahkan; kalau periode sudah lewat
seluruhnya, seluruh hari periode dihitung ulang. `metrik` bersifat in-sample atas data harian
yang dikirim, bukan performa uji model.
