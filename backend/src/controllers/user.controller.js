const bcrypt = require('bcrypt');
const pool = require('../config/db');
const { success, error } = require('../utils/response');
const { maxNumber, formatId } = require('../utils/id');

const PUBLIC_FIELDS = 'id, nama, email, role, status';

const escapeLike = (teks) => teks.replace(/[\\%_]/g, '\\$&');

const listUsers = async (req, res) => {
    try {
        const { q, role, status } = req.validatedQuery;
        const conditions = [];
        const params = [];

        if (q) {
            params.push(`%${escapeLike(q)}%`);
            conditions.push(`(nama ILIKE $${params.length} OR email ILIKE $${params.length})`);
        }
        if (role) {
            params.push(role);
            conditions.push(`role = $${params.length}`);
        }
        if (status) {
            params.push(status);
            conditions.push(`status = $${params.length}`);
        }

        const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

        const result = await pool.query(
            `SELECT ${PUBLIC_FIELDS} FROM "user" ${where} ORDER BY id`,
            params
        );
        // Total seluruh pengguna (tanpa filter), untuk teks "X dari Y pengguna" di frontend
        const total = await pool.query('SELECT COUNT(*) AS jumlah FROM "user"');

        return res.json({
            status: 'success',
            message: 'Daftar pengguna berhasil diambil',
            data: result.rows,
            total_pengguna: Number(total.rows[0].jumlah),
        });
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
    const { nama, email, password, role } = req.body;
    const status = req.body.status || 'Aktif';
    const client = await pool.connect();

    try {
        const hash = await bcrypt.hash(password, 10);

        await client.query('BEGIN');
        // Kunci yang sama dengan pengeluaran, agar ID USR tidak bentrok
        await client.query('SELECT pg_advisory_xact_lock(7001)');

        const last = await maxNumber(client, '"user"');
        const id = formatId('USR', Number(last) + 1, 3);

        await client.query(
            'INSERT INTO "user" (id, nama, email, status, password, role) VALUES ($1, $2, $3, $4, $5, $6)',
            [id, nama, email, status, hash, role]
        );
        await client.query('COMMIT');

        return success(res, { id, nama, email, role, status }, 'Pengguna berhasil ditambahkan', 201);
    } catch (err) {
        await client.query('ROLLBACK');
        if (err.code === '23505' && err.constraint === 'user_email_key') {
            return error(res, 'Email sudah digunakan', 409);
        }
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    } finally {
        client.release();
    }
};

const updateUser = async (req, res) => {
    const { id } = req.params;
    const { nama, email, role, status, password } = req.body;

    if (id === req.user.id) {
        if (role !== req.user.role) {
            return error(res, 'Anda tidak dapat mengubah role akun sendiri', 400);
        }
        if (status === 'Nonaktif') {
            return error(res, 'Anda tidak dapat menonaktifkan akun sendiri', 400);
        }
    }

    try {
        const hash = password ? await bcrypt.hash(password, 10) : null;

        const result = await pool.query(
            `UPDATE "user"
             SET nama = $1, email = $2, role = $3, status = $4, password = COALESCE($5, password)
             WHERE id = $6
             RETURNING ${PUBLIC_FIELDS}`,
            [nama, email, role, status, hash, id]
        );
        if (result.rows.length === 0) return error(res, 'Pengguna tidak ditemukan', 404);
        return success(res, result.rows[0], 'Pengguna berhasil diubah');
    } catch (err) {
        if (err.code === '23505' && err.constraint === 'user_email_key') {
            return error(res, 'Email sudah digunakan', 409);
        }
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
            return error(
                res,
                'Akun tidak dapat dihapus karena sudah memiliki riwayat data. Nonaktifkan akun ini sebagai gantinya.',
                409
            );
        }
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};

module.exports = { listUsers, getUser, createUser, updateUser, resetPassword, deleteUser };
