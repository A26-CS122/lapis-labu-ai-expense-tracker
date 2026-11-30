const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { error } = require('../utils/response');

const authenticate = async (req, res, next) => {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
        return error(res, 'Token tidak ditemukan, silakan login', 401);
    }

    let payload;
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
        return error(res, 'Token tidak valid atau sudah kedaluwarsa', 401);
    }

    try {
        // Token masih sah, tapi akun bisa sudah dihapus/dinonaktifkan Owner:
        // role dan status selalu diambil dari database, bukan dari isi token
        const hasil = await pool.query('SELECT id, role, status FROM "user" WHERE id = $1', [payload.id]);
        if (hasil.rows.length === 0) {
            return error(res, 'Akun tidak valid, silakan login ulang', 401);
        }
        const akun = hasil.rows[0];
        if (akun.status !== 'Aktif') {
            return error(res, 'Akun Anda nonaktif, silakan hubungi Owner', 401);
        }
        req.user = { id: akun.id, role: akun.role };
        next();
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};

module.exports = authenticate;