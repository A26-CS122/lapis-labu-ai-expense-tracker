import os
import io
import re
import json
import time
from collections import Counter
import joblib
from dotenv import load_dotenv
from PIL import Image, ImageOps, ImageEnhance
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
from google.genai import types

# Muat environment variable dari file .env
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY belum diatur di file .env atau environment variable.")

ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "*").split(",")

app = FastAPI(
    title="API AI Pengeluaran - Lapis Labu Samarinda",
    description="REST API untuk OCR Nota Pembelian dan Klasifikasi Kategori Pengeluaran (Tim A26-CS122)",
    version="1.0.0",
)

# Konfigurasi CORS agar dapat diakses oleh front-end / back-end Express.js
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Muat model ML klasifikasi kategori hasil training Colab
MODEL_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "models", "model_klasifikasi_pengeluaran.joblib")
if not os.path.exists(MODEL_PATH):
    raise RuntimeError(f"File model '{MODEL_PATH}' tidak ditemukan. Letakkan di folder models/.")

model_klasifikasi = joblib.load(MODEL_PATH)

# Inisialisasi client Gemini API dengan batas timeout 20 detik per panggilan
client = genai.Client(
    api_key=GEMINI_API_KEY,
    http_options=types.HttpOptions(timeout=20000),
)


# --- Schema Data ---
class ItemBarangOCR(BaseModel):
    nama_barang: str
    jumlah: int
    harga_satuan: int
    total_harga: int


class HasilEkstraksiOCR(BaseModel):
    is_nota: bool
    nama_toko: str
    tanggal_nota: str
    subtotal: int
    total_nominal: int
    daftar_barang: list[ItemBarangOCR]


class InputTeksKlasifikasi(BaseModel):
    teks_barang: str


# --- Fungsi Helper Preprocessing ---
def clean_text(text: str) -> str:
    # Pisahkan CamelCase (misal: "leMinerale" -> "le Minerale", "tehKotak" -> "teh Kotak")
    text = re.sub(r"([a-z])([A-Z])", r"\1 \2", str(text))
    text = text.lower()
    text = re.sub(r"\b\d+x\d+(?:[a-z]+)?\b", " ", text)
    text = re.sub(r"\b\d+(?:[.,]\d+)?\s*(?:kg|gr|g|ml|l|liter|pak|pcs|dos|piring|dus)\b", " ", text)
    text = re.sub(r"[^a-z\s]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def preprocess_image(image_bytes: bytes) -> Image.Image:
    img = Image.open(io.BytesIO(image_bytes))
    img = ImageOps.exif_transpose(img).convert("RGB")
    img.thumbnail((1024, 1024))
    img = ImageEnhance.Contrast(img).enhance(1.2)
    return img


def prediksi_satu_teks(teks: str) -> str:
    teks_bersih = clean_text(teks)
    if not teks_bersih:
        return "Lainnya"

    # Jika tidak ada satu pun kata yang dikenali TF-IDF (OOV), kembalikan "Lainnya"
    # agar bias/intercept model LinearSVC tidak memaksa menebak "Bahan Baku".
    if hasattr(model_klasifikasi, "named_steps") and "tfidf" in model_klasifikasi.named_steps:
        vektor = model_klasifikasi.named_steps["tfidf"].transform([teks_bersih])
        if vektor.nnz == 0:
            return "Lainnya"

    return str(model_klasifikasi.predict([teks_bersih])[0])


FALLBACK_MODELS = [
    "gemini-3.1-flash-lite",
    "gemini-3.5-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-3.8-flash",
]


def generate_ocr_with_fallback(processed_img, prompt: str) -> dict:
    last_err: Exception | None = None
    for model_name in FALLBACK_MODELS:
        for attempt in range(2):
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=[processed_img, prompt],
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json",
                        response_schema=HasilEkstraksiOCR,
                        temperature=0.1,
                    ),
                )
                return json.loads(response.text)
            except Exception as err:
                last_err = err
                err_str = str(err)
                if "503" in err_str or "UNAVAILABLE" in err_str or "429" in err_str:
                    time.sleep(1.0)
                    continue
                else:
                    break
    if last_err is not None:
        raise last_err
    raise RuntimeError("Tidak ada model Gemini yang tersedia.")


# --- Endpoints ---
@app.get("/")
def health_check():
    return {
        "status": "online",
        "service": "AI OCR & Klasifikasi Pengeluaran Lapis Labu Samarinda",
        "tim": "A26-CS122",
    }


@app.post("/api/klasifikasi")
def klasifikasi_teks(payload: InputTeksKlasifikasi):
    """Endpoint untuk prediksi kategori saat Admin mengetik input manual."""
    if not payload.teks_barang or not payload.teks_barang.strip():
        raise HTTPException(status_code=400, detail="Teks barang tidak boleh kosong.")

    kategori = prediksi_satu_teks(payload.teks_barang)
    return {
        "status": "success",
        "teks_input": payload.teks_barang,
        "kategori_prediksi": kategori,
    }


@app.post("/api/scan-nota")
async def scan_nota(file: UploadFile = File(...)):
    """Endpoint utama: Ekstraksi OCR nota via Gemini API + Klasifikasi kategori via model terlatih."""
    allowed_types = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Format file tidak didukung. Gunakan gambar JPG, PNG, atau WEBP.",
        )

    image_bytes = await file.read()
    # Batas ukuran maksimal 5 MB
    if len(image_bytes) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Ukuran file maksimal 5 MB.")

    try:
        processed_img = preprocess_image(image_bytes)

        prompt = (
            "Anda adalah sistem pembaca struk/nota belanja. Periksa foto dan ekstrak informasi dari foto nota ini secara akurat:\n"
            "0. is_nota: Bernilai true HANYA jika foto benar-benar menampilkan nota, struk belanja, kwitansi, atau faktur transaksi yang tulisannya bisa dibaca. Bernilai false jika foto bukan nota (misalnya foto laptop, botol, wajah, ruangan, atau terlalu buram/terpotong hingga item & nominal transaksi tidak terbaca).\n"
            "1. nama_toko: Nama toko, warung, atau penjual (isi 'Tidak Terbaca' jika tidak ada).\n"
            "2. tanggal_nota: Tanggal transaksi dalam format YYYY-MM-DD (isi string kosong '' jika tidak terbaca).\n"
            "3. subtotal: Total harga barang sebelum diskon/pajak dalam angka bulat integer tanpa titik/koma/Rp (jika tidak ada rincian subtotal terpisah, samakan dengan total_nominal).\n"
            "4. total_nominal: Total akhir pembayaran yang harus dibayar dalam angka bulat integer tanpa titik/koma/Rp (isi 0 jika tidak terbaca).\n"
            "5. daftar_barang: Daftar setiap item barang yang dibeli dengan rincian:\n"
            "   - nama_barang: Nama item belanjaan beserta varian/beratnya jika ada (contoh: 'Labu Kuning (5 kg)').\n"
            "   - jumlah: Kuantitas/jumlah barang (integer, isi 1 jika tidak tertera).\n"
            "   - harga_satuan: Harga satuan per barang dalam angka bulat tanpa Rp/titik (integer, isi 0 jika tidak tertera).\n"
            "   - total_harga: Total harga untuk item tersebut (jumlah * harga_satuan atau nominal baris barang, integer).\n\n"
            "Panduan Few-Shot (Contoh Ekstraksi):\n"
            "--- Contoh ---\n"
            "Teks Nota: 'TOKO BERKAH - Tgl: 15/09/2026 - 2x Terigu Cakra @12.000 = 24.000, 1x Gula Pasir 1kg = 17.500. Total: 41.500'\n"
            "Hasil Ekstraksi:\n"
            "{\n"
            "  \"is_nota\": true,\n"
            "  \"nama_toko\": \"TOKO BERKAH\",\n"
            "  \"tanggal_nota\": \"2026-09-15\",\n"
            "  \"subtotal\": 41500,\n"
            "  \"total_nominal\": 41500,\n"
            "  \"daftar_barang\": [\n"
            "    {\"nama_barang\": \"Terigu Cakra\", \"jumlah\": 2, \"harga_satuan\": 12000, \"total_harga\": 24000},\n"
            "    {\"nama_barang\": \"Gula Pasir 1kg\", \"jumlah\": 1, \"harga_satuan\": 17500, \"total_harga\": 17500}\n"
            "  ]\n"
            "}\n"
            "--- Akhir Contoh ---\n\n"
            "Jangan mengarang data dan jangan menentukan kategori pengeluaran."
        )

        hasil_ocr = generate_ocr_with_fallback(processed_img, prompt)
        daftar_barang = hasil_ocr.get("daftar_barang", [])

        # Klasifikasikan setiap item menggunakan model ML milik tim sendiri
        detail_items = []
        daftar_kategori = []
        for item in daftar_barang:
            nama_barang = item.get("nama_barang", "") if isinstance(item, dict) else item.nama_barang
            jumlah = item.get("jumlah", 1) if isinstance(item, dict) else item.jumlah
            harga_satuan = item.get("harga_satuan", 0) if isinstance(item, dict) else item.harga_satuan
            total_harga = item.get("total_harga", 0) if isinstance(item, dict) else item.total_harga

            # Jika harga_satuan ada tapi total_harga 0, hitung otomatis
            if total_harga == 0 and harga_satuan > 0 and jumlah > 0:
                total_harga = jumlah * harga_satuan
            # Jika total_harga ada tapi harga_satuan 0, hitung perkiraan satuan
            elif harga_satuan == 0 and total_harga > 0 and jumlah > 0:
                harga_satuan = total_harga // jumlah

            kategori = prediksi_satu_teks(nama_barang)
            detail_items.append({
                "nama_barang": nama_barang,
                "jumlah": jumlah,
                "harga_satuan": harga_satuan,
                "total_harga": total_harga,
                "kategori": kategori,
            })
            daftar_kategori.append(kategori)

        # Tentukan kategori utama nota
        if daftar_kategori:
            kategori_utama = Counter(daftar_kategori).most_common(1)[0][0]
        else:
            kategori_utama = "Lainnya"

        subtotal = hasil_ocr.get("subtotal", 0)
        total_nominal = hasil_ocr.get("total_nominal", 0)

        # Fallback jika subtotal / total_nominal bernilai 0 tapi ada total_harga barang
        if subtotal == 0 and detail_items:
            subtotal = sum(item["total_harga"] for item in detail_items)
        if total_nominal == 0 and subtotal > 0:
            total_nominal = subtotal
        if subtotal == 0 and total_nominal > 0:
            subtotal = total_nominal

        is_nota = bool(hasil_ocr.get("is_nota", False))
        nama_toko = str(hasil_ocr.get("nama_toko", "")).strip()

        if not is_nota or (
            not detail_items
            and total_nominal == 0
            and nama_toko in ("", "Tidak Terbaca")
        ):
            raise HTTPException(
                status_code=422,
                detail="Foto tidak terdeteksi sebagai nota/struk belanja atau tulisan tidak terbaca. Silakan foto ulang nota dengan jelas.",
            )

        return {
            "status": "success",
            "data": {
                "nama_toko": nama_toko,
                "tanggal_nota": hasil_ocr.get("tanggal_nota", ""),
                "subtotal": subtotal,
                "total_nominal": total_nominal,
                "kategori_rekomendasi": kategori_utama,
                "items": detail_items,
            },
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Nota sulit dibaca atau terjadi gangguan layanan AI. Silakan isi/koreksi manual. Detail: {str(e)}",
        )
