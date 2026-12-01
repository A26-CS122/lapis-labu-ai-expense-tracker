// Jembatan ke layanan FastAPI Data Science (prediksi/rekomendasi).
// DS_SERVICE_URL kosong = belum dikonfigurasi; /expenses/insights tetap menjawab
// dengan rekomendasi yang dihitung dari data pengeluaran sendiri (fallback).
const BASE_URL = (process.env.DS_SERVICE_URL || '').replace(/\/+$/, '');
const TIMEOUT_MS = Number(process.env.DS_TIMEOUT_MS) || 15000;

class DsError extends Error {
    constructor(pesan, status = 'failed') {
        super(pesan);
        this.name = 'DsError';
        this.status = status; // 'failed' | 'timeout' | 'tidak_dikonfigurasi'
    }
}

// Kontrak dengan tim DS (dokumentasi: docs/api-contract.md §Insight):
//   POST {DS_SERVICE_URL}/api/prediksi
//   kirim  { periode:{dari,sampai}, harian:[{tanggal,total}], mingguan:[{dari,sampai,total}], kategori:[{kategori,total}] }
//   terima { status:'success', data:{ prediksi_total, satuan, model, metrik } }
const prediksi = async (fitur) => {
    if (!BASE_URL) {
        throw new DsError('Layanan prediksi belum dikonfigurasi', 'tidak_dikonfigurasi');
    }

    let respons;
    try {
        respons = await fetch(`${BASE_URL}/api/prediksi`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(fitur),
            signal: AbortSignal.timeout(TIMEOUT_MS),
        });
    } catch (err) {
        if (err.name === 'TimeoutError' || err.name === 'AbortError') {
            throw new DsError('Layanan prediksi tidak merespons', 'timeout');
        }
        throw new DsError('Layanan prediksi tidak dapat dihubungi', 'failed');
    }

    const teks = await respons.text();
    let isi = null;
    try {
        isi = JSON.parse(teks);
    } catch (err) {
        isi = null;
    }

    if (!respons.ok) {
        const pesan = (isi && (isi.detail || isi.message)) || `Layanan prediksi menjawab ${respons.status}`;
        const status = respons.status === 429 || respons.status === 503 ? 'timeout' : 'failed';
        throw new DsError(String(pesan), status);
    }

    const data = (isi && isi.data) || isi;
    const angka = data && Number(data.prediksi_total);
    if (!data || !Number.isFinite(angka)) {
        throw new DsError('Balasan layanan prediksi tidak dikenali', 'failed');
    }

    return {
        prediksi_total: angka,
        satuan: data.satuan || 'Rp',
        model: data.model || null,
        metrik: data.metrik || null,
    };
};

module.exports = { DsError, prediksi };
