const pool = require('../config/db');
const BASE_URL = (process.env.AI_SERVICE_URL || 'http://localhost:8000').replace(/\/+$/, '');
const TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS) || 30000;
const BATAS_BYTE = (Number(process.env.MAX_UPLOAD_MB) || 10) * 1024 * 1024;
class AiError extends Error {
    constructor(pesan, status = 'failed') {
        super(pesan);
        this.name = 'AiError';
        this.status = status; 
    }
}
const panggil = async (jalur, opsi) => {
    let respons;
    try {
        respons = await fetch(`${BASE_URL}${jalur}`, {
            ...opsi,
            signal: AbortSignal.timeout(TIMEOUT_MS),
        });
    } catch (err) {
        if (err.name === 'TimeoutError' || err.name === 'AbortError') {
            throw new AiError('Layanan AI tidak merespons, silakan isi manual', 'timeout');
        }
        throw new AiError('Layanan AI tidak dapat dihubungi, silakan isi manual', 'failed');
    }
    const teks = await respons.text();
    let isi = null;
    try {
        isi = JSON.parse(teks);
    } catch (err) {
        isi = null;
    }
    if (!respons.ok) {
        const pesan = (isi && (isi.detail || isi.message)) || `Layanan AI menjawab ${respons.status}`;
        const status = respons.status === 429 || respons.status === 503 ? 'timeout' : 'failed';
        throw new AiError(String(pesan), status);
    }
    if (!isi || isi.status !== 'success') {
        throw new AiError('Balasan layanan AI tidak dikenali', 'failed');
    }
    return isi.data ?? isi;
};
const scanNota = async (buffer, mime) => {
    if (buffer.length > BATAS_BYTE) {
        throw new AiError(`Ukuran foto melebihi batas ${BATAS_BYTE / (1024 * 1024)} MB layanan AI`, 'failed');
    }
    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const form = new FormData();
    form.append('file', new Blob([buffer], { type: mime }), `nota.${ext}`);
    return panggil('/api/scan-nota', { method: 'POST', body: form });
};
const klasifikasi = async (teks) => {
    const hasil = await panggil('/api/klasifikasi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teks_barang: teks }),
    });
    return hasil.kategori_prediksi;
};
const catatLog = async ({ idUser, lampiran, hasil, status, pesanError, durasiMs }) =>
    pool.query(
        `INSERT INTO ai_logs (id, id_user, lampiran, hasil, status, pesan_error, durasi_ms)
         SELECT 'AIL-' || LPAD((COALESCE(MAX(CAST(SUBSTRING(id FROM '[0-9]+$') AS INTEGER)), 0) + 1)::text, 3, '0'),
                $1, $2, $3, $4, $5, $6
         FROM ai_logs`,
        [
            idUser,
            lampiran,
            hasil === null || hasil === undefined ? null : JSON.stringify(hasil),
            status,
            pesanError,
            durasiMs,
        ]
    );
module.exports = { AiError, scanNota, klasifikasi, catatLog };
