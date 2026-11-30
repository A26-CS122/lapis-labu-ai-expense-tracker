const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { success, error } = require('../utils/response');

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const result = await pool.query(
            'SELECT id, nama, email, password, role, status FROM "user" WHERE LOWER(email) = LOWER($1)',
            [email]
        );
        const user = result.rows[0];
        const passwordCocok = user ? await bcrypt.compare(password, user.password) : false;

        // Pesan sama untuk email tidak terdaftar maupun password salah
        if (!user || !passwordCocok) {
            return error(res, 'Email atau kata sandi yang Anda masukkan salah.', 401);
        }

        // Status dicek setelah password benar, agar status akun tidak bocor ke penebak password
        if (user.status !== 'Aktif') {
            return error(res, 'Akun Anda nonaktif. Silakan hubungi Owner.', 403);
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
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

module.exports = { login };