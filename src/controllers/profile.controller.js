const bcrypt = require('bcrypt');
const pool = require('../config/db');
const { success, error } = require('../utils/response');

const getProfile = async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, nama, email, role, status FROM "user" WHERE id = $1',
            [req.user.id]
        );
        if (result.rows.length === 0) {
            return error(res, 'Pengguna tidak ditemukan', 404);
        }
        return success(res, result.rows[0], 'Profil berhasil diambil');
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};

const updateProfile = async (req, res) => {
    try {
        // Hanya nama yang diubah; id dan role tidak boleh (field lain dibuang stripUnknown)
        const result = await pool.query(
            'UPDATE "user" SET nama = $1 WHERE id = $2 RETURNING id, nama, email, role, status',
            [req.body.nama, req.user.id]
        );
        if (result.rows.length === 0) {
            return error(res, 'Pengguna tidak ditemukan', 404);
        }
        return success(res, result.rows[0], 'Profil berhasil diubah');
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};

const changePassword = async (req, res) => {
    const { password_lama, password_baru } = req.body;

    try {
        const result = await pool.query(
            'SELECT password FROM "user" WHERE id = $1',
            [req.user.id]
        );
        if (result.rows.length === 0) {
            return error(res, 'Pengguna tidak ditemukan', 404);
        }

        const cocok = await bcrypt.compare(password_lama, result.rows[0].password);
        // 400, bukan 401: sesi masih sah, hanya password lama yang salah
        if (!cocok) {
            return error(res, 'Password lama salah', 400);
        }

        const hash = await bcrypt.hash(password_baru, 10);
        await pool.query('UPDATE "user" SET password = $1 WHERE id = $2', [hash, req.user.id]);
        return success(res, null, 'Password berhasil diubah');
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};

module.exports = { getProfile, updateProfile, changePassword };