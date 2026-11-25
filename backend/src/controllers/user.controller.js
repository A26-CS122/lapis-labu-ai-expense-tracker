const bcrypt = require('bcrypt');
const pool = require('../config/db');
const { success, error } = require('../utils/response');
const { maxNumber, formatId } = require('../utils/id');

const PUBLIC_FIELDS = 'id, nama, role';

const listUsers = async (req, res) => {
    try {
        const result = await pool.query(`SELECT ${PUBLIC_FIELDS} FROM "user" ORDER BY id`);
        return success(res, result.rows, 'Daftar pengguna berhasil diambil');
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};

const getUser = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT ${PUBLIC_FIELDS} FROM "user" WHERE id = $1`,
            [req.params.id]
        );
        if (result.rows.length === 0) return error(res, 'Pengguna tidak ditemukan', 404);
        return success(res, result.rows[0], 'Pengguna berhasil diambil');
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};

const createUser = async (req, res) => {
    const { nama, password, role } = req.body;
    const client = await pool.connect();

    try {
        const hash = await bcrypt.hash(password, 10);

        await client.query('BEGIN');
        // Kunci yang sama dengan pengeluaran, agar ID USR tidak bentrok
        await client.query('SELECT pg_advisory_xact_lock(7001)');

        const last = await maxNumber(client, '"user"');
        const id = formatId('USR', Number(last) + 1, 3);

        await client.query(
            'INSERT INTO "user" (id, nama, password, role) VALUES ($1, $2, $3, $4)',
            [id, nama, hash, role]
        );
        await client.query('COMMIT');

        return success(res, { id, nama, role }, 'Pengguna berhasil ditambahkan', 201);
    } catch (err) {
        await client.query('ROLLBACK');
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    } finally {
        client.release();
    }
};

const updateUser = async (req, res) => {
    const { id } = req.params;
    const { nama, role } = req.body;

    if (id === req.user.id && role !== req.user.role) {
        return error(res, 'Anda tidak dapat mengubah role akun sendiri', 400);
    }

    try {
        const result = await pool.query(
            `UPDATE "user" SET nama = $1, role = $2 WHERE id = $3 RETURNING ${PUBLIC_FIELDS}`,
            [nama, role, id]
        );
        if (result.rows.length === 0) return error(res, 'Pengguna tidak ditemukan', 404);
        return success(res, result.rows[0], 'Pengguna berhasil diubah');
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};

const resetPassword = async (req, res) => {
    try {
        const hash = await bcrypt.hash(req.body.password_baru, 10);
        const result = await pool.query(
            'UPDATE "user" SET password = $1 WHERE id = $2',
            [hash, req.params.id]
        );
        if (result.rowCount === 0) return error(res, 'Pengguna tidak ditemukan', 404);
        return success(res, null, 'Password berhasil direset');
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};

const deleteUser = async (req, res) => {
    const { id } = req.params;

    if (id === req.user.id) {
        return error(res, 'Anda tidak dapat menghapus akun sendiri', 400);
    }

    try {
        const result = await pool.query('DELETE FROM "user" WHERE id = $1', [id]);
        if (result.rowCount === 0) return error(res, 'Pengguna tidak ditemukan', 404);
        return success(res, null, 'Pengguna berhasil dihapus');
    } catch (err) {
        // 23503: masih direferensikan pengeluaran / ai_logs (ON DELETE RESTRICT)
        if (err.code === '23503') {
            return error(res, 'Akun tidak dapat dihapus karena sudah memiliki riwayat pengeluaran', 409);
        }
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};

module.exports = { listUsers, getUser, createUser, updateUser, resetPassword, deleteUser };
