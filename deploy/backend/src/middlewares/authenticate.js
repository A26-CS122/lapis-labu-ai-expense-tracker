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
        // Token masih sah, tapi akunnya bisa sudah dihapus Owner: akses harus ikut dicabut
        const hasil = await pool.query('SELECT id FROM "user" WHERE id = $1', [payload.id]);
        if (hasil.rows.length === 0) {
            return error(res, 'Akun tidak valid, silakan login ulang', 401);
        }
        req.user = payload;
        next();
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};

module.exports = authenticate;