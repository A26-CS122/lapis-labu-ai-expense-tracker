const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const blacklist = require('../utils/tokenBlacklist');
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
    if (blacklist.tercabutkah(payload.jti)) {
        return error(res, 'Token sudah tidak berlaku, silakan login ulang', 401);
    }
    try {
        const hasil = await pool.query('SELECT id, email, role, status FROM "user" WHERE id = $1', [payload.id]);
        if (hasil.rows.length === 0) {
            return error(res, 'Akun tidak valid, silakan login ulang', 401);
        }
        const akun = hasil.rows[0];
        if (akun.status !== 'Aktif') {
            return error(res, 'Akun Anda nonaktif, silakan hubungi Owner', 401);
        }
        req.user = { id: akun.id, email: akun.email, role: akun.role };
        next();
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};
module.exports = authenticate;