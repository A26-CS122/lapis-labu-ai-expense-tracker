const BATAS_GAGAL = Number(process.env.LOGIN_MAKS_GAGAL) || 5;
const JENDELA_MS = (Number(process.env.LOGIN_JENDELA_MENIT) || 15) * 60 * 1000;

const catatan = new Map();

const kunci = (req) => `${req.ip}|${String(req.body.email || '').toLowerCase()}`;

const bersihkanKedaluwarsa = () => {
    const sekarang = Date.now();
    for (const [k, v] of catatan) {
        if (v.sampai <= sekarang) catatan.delete(k);
    }
};

const loginLimiter = (req, res, next) => {
    bersihkanKedaluwarsa();
    const k = kunci(req);
    const data = catatan.get(k);
    if (data && data.gagal >= BATAS_GAGAL && data.sampai > Date.now()) {
        const sisaDetik = Math.ceil((data.sampai - Date.now()) / 1000);
        res.set('Retry-After', String(sisaDetik));
        return res.status(429).json({
            status: 'error',
            message: `Terlalu banyak percobaan login. Coba lagi dalam ${Math.ceil(sisaDetik / 60)} menit.`,
        });
    }
    next();
};

loginLimiter.catatGagal = (req) => {
    const k = kunci(req);
    const data = catatan.get(k);
    if (data && data.sampai > Date.now()) {
        data.gagal += 1;
        return;
    }
    catatan.set(k, { gagal: 1, sampai: Date.now() + JENDELA_MS });
};

loginLimiter.catatSukses = (req) => {
    catatan.delete(kunci(req));
};

loginLimiter.bersihkan = () => catatan.clear();

module.exports = loginLimiter;
