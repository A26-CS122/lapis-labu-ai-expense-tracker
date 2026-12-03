"""Layanan prediksi pengeluaran (FastAPI) untuk Lapis Labu Samarinda.

Model diambil apa adanya dari notebook tim DS
(Proyek_Machine_Learning_UMKM_Lapis_Labu_Samarinda.ipynb):
  fitur  : hari, bulan, kode_kategori, rata_pengeluaran_sebelumnya
  target : total_harga per transaksi
Model = estimator sklearn murni (bukan pipeline), jadi imputasi & fitur
dihitung di sini sebelum predict.
"""
import os
from datetime import date, datetime, timedelta

import joblib
import numpy as np
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

MODEL_PATH = os.getenv("DS_MODEL_PATH", "model_prediksi_pengeluaran_lapis_labu.joblib")

# Urutan kode kategori mengikuti `pd.Categorical.cat.codes` (alfabetis) pada dataset latih.
KODE_KATEGORI = {"Bahan Baku": 0, "Kemasan": 1, "Lainnya": 2, "Operasional": 3}
KODE_ID = {"KAT-001": 0, "KAT-002": 1, "KAT-003": 3, "KAT-004": 2}

app = FastAPI(title="API Prediksi Pengeluaran - Lapis Labu", version="1.0.0")

if not os.path.exists(MODEL_PATH):
    raise RuntimeError(f"Model '{MODEL_PATH}' tidak ditemukan.")
model = joblib.load(MODEL_PATH)


class Periode(BaseModel):
    dari: str
    sampai: str


class Harian(BaseModel):
    tanggal: str
    total: float


class Kategori(BaseModel):
    kategori: str
    total: float


class Fitur(BaseModel):
    periode: Periode
    harian: list[Harian] = []
    mingguan: list[dict] = []
    kategori: list[Kategori] = []


def _tanggal(teks: str) -> date:
    return datetime.strptime(teks, "%Y-%m-%d").date()


def _kode(kategori: list[Kategori]) -> int:
    if not kategori:
        return KODE_KATEGORI["Lainnya"]
    utama = max(kategori, key=lambda k: k.total).kategori
    return KODE_ID.get(utama, KODE_KATEGORI.get(utama, KODE_KATEGORI["Lainnya"]))


@app.get("/")
def health():
    return {"status": "online", "model": type(model).__name__}


@app.post("/api/prediksi")
def prediksi(fitur: Fitur):
    try:
        mulai, akhir = _tanggal(fitur.periode.dari), _tanggal(fitur.periode.sampai)
    except ValueError:
        raise HTTPException(status_code=400, detail="Format periode harus YYYY-MM-DD.")

    harian = sorted(fitur.harian, key=lambda h: h.tanggal)
    total_harian = [float(h.total) for h in harian]
    if not total_harian:
        raise HTTPException(status_code=400, detail="Data harian kosong, tidak bisa memprediksi.")

    # Rata-rata 7 hari terakhir; jika kurang, pakai yang ada (median pengganti = rata-rata).
    jendela = total_harian[-7:]
    rata = float(np.mean(jendela))
    kode = _kode(fitur.kategori)

    # Hari yang belum terjadi di dalam periode -> diprediksi, lalu dijumlahkan.
    kemarin = max(_tanggal(harian[-1].tanggal), date.today() - timedelta(days=1))
    hari_sisa = [
        mulai + timedelta(days=i)
        for i in range((akhir - mulai).days + 1)
        if mulai + timedelta(days=i) > kemarin
    ]
    if not hari_sisa:
        # Periode sudah lewat seluruhnya: hitung ulang seluruh hari di periode itu.
        hari_sisa = [mulai + timedelta(days=i) for i in range((akhir - mulai).days + 1)]

    fitur_baris = [[d.day, d.month, kode, rata] for d in hari_sisa]
    prediksi_harian = [max(0.0, float(v)) for v in model.predict(np.array(fitur_baris))]
    total = float(sum(prediksi_harian))

    # Metrik in-sample atas data harian yang dikirim (bukan klaim performa uji).
    aktual = np.array(total_harian)
    tebak = np.array([max(0.0, float(v)) for v in model.predict(np.array([[d.day, d.month, kode, rata] for d in [
        datetime.strptime(h.tanggal, "%Y-%m-%d").date() for h in harian
    ]]))])
    selisih = aktual - tebak
    mae = float(np.mean(np.abs(selisih)))
    ss_res = float(np.sum(selisih ** 2))
    ss_tot = float(np.sum((aktual - aktual.mean()) ** 2))
    r2 = 1 - ss_res / ss_tot if ss_tot else 0.0

    return {
        "status": "success",
        "data": {
            "prediksi_total": round(total),
            "satuan": "Rp",
            "model": type(model).__name__,
            "metrik": {
                "mae": round(mae),
                "r2": round(r2, 4),
                "cakupan": "in-sample data harian yang dikirim",
                "jumlah_hari_diprediksi": len(hari_sisa),
            },
        },
    }
