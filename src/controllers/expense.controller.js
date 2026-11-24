const pool = require('../config/db');
const { success, error } = require('../utils/response');
const { getExpenseDetail } = require('../services/expense.service');

const maxNumber = async (client, table) => {
    const r = await client.query(
        `SELECT COALESCE(MAX(CAST(SUBSTRING(id FROM '[0-9]+$') AS INTEGER)), 0) AS max FROM ${table}`
    );
    return r.rows[0].max;
};

const formatId = (prefix, n, pad) => `${prefix}-${String(n).padStart(pad, '0')}`;

const createExpense = async (req, res) => {
    const { tanggal, nama_toko, catatan, lampiran, items } = req.body;
    const client = await pool.connect();

    try {
        await client.query('BEGIN');
        // Kunci agar dua request bersamaan tidak menghasilkan ID yang sama
        await client.query('SELECT pg_advisory_xact_lock(7001)');

        const lastExpense = await maxNumber(client, 'pengeluaran');
        let lastDetail = await maxNumber(client, 'detail_pengeluaran');
        let lastProduk = await maxNumber(client, 'produk');

        const idPengeluaran = formatId('LLP', lastExpense + 1, 3);

        const rows = items.map((it) => ({
            ...it,
            subtotal: Math.round(it.harga_satuan * it.jumlah),
            idProduk: formatId('PRD', ++lastProduk, 3),
            idDetail: formatId('DTL', ++lastDetail, 4),
        }));
        const total = rows.reduce((sum, r) => sum + r.subtotal, 0);

        await client.query(
            `INSERT INTO pengeluaran (id, id_user, total_harga, tanggal_nota, lampiran, catatan, nama_toko)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [idPengeluaran, req.user.id, total, tanggal, lampiran || null, catatan || null, nama_toko || null]
        );

        for (const r of rows) {
            await client.query(
                `INSERT INTO produk (id, id_kategori, nama_barang, satuan_harga, jumlah_barang, subtotal)
         VALUES ($1, $2, $3, $4, $5, $6)`,
                [r.idProduk, r.kategori_id, r.nama_barang, r.harga_satuan, r.jumlah, r.subtotal]
            );
            await client.query(
                `INSERT INTO detail_pengeluaran (id, id_pengeluaran, id_produk) VALUES ($1, $2, $3)`,
                [r.idDetail, idPengeluaran, r.idProduk]
            );
        }

        await client.query('COMMIT');

        const detail = await getExpenseDetail(idPengeluaran);
        return success(res, detail, 'Pengeluaran berhasil disimpan', 201);
    } catch (err) {
        await client.query('ROLLBACK');
        if (err.code === '23503') {
            return error(res, 'Kategori tidak valid', 400);
        }
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    } finally {
        client.release();
    }
};

const getExpense = async (req, res) => {
    try {
        const detail = await getExpenseDetail(req.params.id);
        if (!detail) return error(res, 'Pengeluaran tidak ditemukan', 404);
        return success(res, detail, 'Detail pengeluaran berhasil diambil');
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};

module.exports = { createExpense, getExpense };