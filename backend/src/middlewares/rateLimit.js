const MAKS = Number(process.env.RATE_MAKS) || 1000;
const JENDELA_MS = (Number(process.env.RATE_JENDELA_MENIT) || 15) * 60 * 1000;

const hitung = new Map();

const bersihkan = () => {
    const sekarang = Date.now();
    for (const [ip, data] of hitung) {
        if (data.sampai <= sekarang) hitung.delete(ip);
    }
};

const rateLimit = (req, res, next) => {
    bersihkan();
    const ip = req.ip;
    const data = hitung.get(ip);
    if (!data || data.sampai <= Date.now()) {
        hitung.set(ip, { jumlah: 1, sampai: Date.now() + JENDELA_MS });
        return next();
    }
    data.jumlah += 1;
    if (data.jumlah > MAKS) {
        const sisa = Math.ceil((data.sampai - Date.now()) / 1000);
        res.set('Retry-After', String(sisa));
        return res.status(429).json({
            status: 'error',
            message: `Terlalu banyak permintaan. Coba lagi dalam ${Math.ceil(sisa / 60)} menit.`,
        });
    }
    next();
};

rateLimit.bersihkan = () => hitung.clear();
rateLimit.batas = () => MAKS;

module.exports = rateLimit;