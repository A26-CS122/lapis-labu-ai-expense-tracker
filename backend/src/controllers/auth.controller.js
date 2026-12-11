const crypto = require('crypto');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const loginLimiter = require('../middlewares/loginLimiter');
const blacklist = require('../utils/tokenBlacklist');
const audit = require('../services/audit.service');
const { success, error } = require('../utils/response');

const HASH_DUMMY = '$2b$10$8KXB7OEeHGbdyzXlr1UH6.ogKhPxY2H0MzhZO6rBL6gCRGk563.AS';

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await pool.query(
            'SELECT id, nama, email, password, role, status FROM "user" WHERE LOWER(email) = LOWER($1)',
            [email]
        );
        const user = result.rows[0];
        const passwordCocok = await bcrypt.compare(password, user ? user.password : HASH_DUMMY);
        if (!user || !passwordCocok) {
            loginLimiter.catatGagal(req);
            audit.catatLogin({ email, ip: req.ip, hasil: 'gagal', pesan: 'kredensial salah' });
            return error(res, 'Email atau kata sandi yang Anda masukkan salah.', 401);
        }
        if (user.status !== 'Aktif') {
            audit.catatLogin({ email, ip: req.ip, hasil: 'gagal', pesan: 'akun nonaktif' });
            return error(res, 'Akun Anda nonaktif. Silakan hubungi Owner.', 403);
        }
        loginLimiter.catatSukses(req);
        audit.catatLogin({ email, ip: req.ip, hasil: 'berhasil', pesan: user.role });
        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '1d', jwtid: crypto.randomUUID() }
        );
        return success(
            res,
            {
                token,
                user: {
                    id: user.id,
                    nama: user.nama,
                    email: user.email,
                    role: user.role,
                    status: user.status,
                },
            },
            'Login berhasil'
        );
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};
const logout = (req, res) => {
    const [, token] = (req.headers.authorization || '').split(' ');
    const payload = jwt.decode(token) || {};
    blacklist.tambah(payload.jti, payload.exp);
    audit.catatLogout({ idUser: req.user.id, email: req.user.email, ip: req.ip });
    return success(res, { tercabut: Boolean(payload.jti) }, 'Logout berhasil, token tidak berlaku lagi');
};

module.exports = { login, logout };