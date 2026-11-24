const pool = require('../config/db');
const { success, error } = require('../utils/response');

const getProfile = async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, nama, role FROM "user" WHERE id = $1',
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

module.exports = { getProfile };