const pool = require('../config/db');
const { success, error } = require('../utils/response');

const getCategories = async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, nama_kategori AS nama FROM kategori_barang ORDER BY id'
        );
        return success(res, result.rows, 'Kategori berhasil diambil');
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};

module.exports = { getCategories };