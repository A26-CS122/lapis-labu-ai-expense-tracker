const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const pool = require('../config/db');
const { success, error } = require('../utils/response');
const { getExpenseDetail } = require('../services/expense.service');
const { maxNumber, formatId } = require('../utils/id');

// Simpan foto nota ke disk (nama file dibuat server, bukan dari klien)
const scanExpense = async (req, res) => {
    try {
        // Relatif terhadap folder backend, bukan cwd proses
        const dir = path.resolve(__dirname, '../../', process.env.UPLOAD_DIR || 'uploads');
        fs.mkdirSync(dir, { recursive: true });

        const tanggal = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' }).replaceAll('-', '');
        const acak = crypto.randomBytes(4).toString('hex');
        const lampiran = `nota-${tanggal}-${acak}.${req.detected.ext}`;

        fs.writeFileSync(path.join(dir, lampiran), req.file.buffer);

        // TODO Minggu 3: panggil layanan OCR (FastAPI) di sini
        return success(
            res,
            { lampiran, tipe: req.detected.tipe, ukuran_byte: req.file.size },
            'Foto nota berhasil diunggah'
        );
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};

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
            // Bedakan pelanggaran FK kategori vs akun (user) yang sudah dihapus
            if (err.constraint === 'pengeluaran_id_user_fkey') {
                return error(res, 'Akun tidak valid, silakan login ulang', 401);
            }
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

const listExpenses = async (req, res) => {
    try {
        const { search, tahun, bulan, minggu, hari, kategori_id, page, limit } = req.validatedQuery;

        const conditions = [];
        const params = [];
        const add = (sql, value) => {
            params.push(value);
            conditions.push(sql.replaceAll('?', `$${params.length}`));
        };

        if (search) {
            const kata = `%${search.replace(/[\\%_]/g, '\\$&')}%`;
            add(
                `(p.nama_toko ILIKE ? OR EXISTS (
                   SELECT 1 FROM detail_pengeluaran d
                   JOIN produk pr ON pr.id = d.id_produk
                   WHERE d.id_pengeluaran = p.id AND pr.nama_barang ILIKE ?))`,
                kata
            );
        }
        if (tahun) add('EXTRACT(YEAR FROM p.tanggal_nota) = ?', tahun);
        if (bulan) add('EXTRACT(MONTH FROM p.tanggal_nota) = ?', bulan);
        if (minggu) add('EXTRACT(WEEK FROM p.tanggal_nota) = ?', minggu);
        if (hari) add('p.tanggal_nota = ?::date', hari);
        if (kategori_id) {
            add(
                `EXISTS (
                   SELECT 1 FROM detail_pengeluaran d
                   JOIN produk pr ON pr.id = d.id_produk
                   WHERE d.id_pengeluaran = p.id AND pr.id_kategori = ?)`,
                kategori_id
            );
        }

        const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

        const countResult = await pool.query(
            `SELECT COUNT(*) AS jumlah FROM pengeluaran p ${where}`,
            params
        );
        const totalData = Number(countResult.rows[0].jumlah);

        const offset = (page - 1) * limit;
        const dataResult = await pool.query(
            `SELECT p.id,
                    TO_CHAR(p.tanggal_nota, 'YYYY-MM-DD') AS tanggal,
                    p.nama_toko,
                    p.total_harga,
                    ARRAY(
                      SELECT DISTINCT k.nama_kategori
                      FROM detail_pengeluaran d
                      JOIN produk pr ON pr.id = d.id_produk
                      JOIN kategori_barang k ON k.id = pr.id_kategori
                      WHERE d.id_pengeluaran = p.id
                      ORDER BY k.nama_kategori
                    ) AS kategori
             FROM pengeluaran p
             ${where}
             ORDER BY p.tanggal_nota DESC, p.id DESC
             LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
            [...params, limit, offset]
        );

        return res.json({
            status: 'success',
            message: 'Daftar pengeluaran berhasil diambil',
            data: dataResult.rows.map((r) => ({
                id: r.id,
                tanggal: r.tanggal,
                nama_toko: r.nama_toko,
                total: Number(r.total_harga),
                kategori: r.kategori,
            })),
            pagination: {
                page,
                limit,
                total_data: totalData,
                total_page: Math.ceil(totalData / limit),
            },
        });
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};

const updateExpense = async (req, res) => {
    const { id } = req.params;
    const { tanggal, nama_toko, catatan, lampiran, items } = req.body;
    const client = await pool.connect();

    try {
        await client.query('BEGIN');
        // Kunci yang sama dengan POST, supaya pembuatan ID tidak bentrok
        await client.query('SELECT pg_advisory_xact_lock(7001)');

        const ada = await client.query('SELECT id FROM pengeluaran WHERE id = $1', [id]);
        if (ada.rows.length === 0) {
            await client.query('ROLLBACK');
            return error(res, 'Pengeluaran tidak ditemukan', 404);
        }

        const lama = await client.query(
            'SELECT id_produk FROM detail_pengeluaran WHERE id_pengeluaran = $1',
            [id]
        );
        const produkLama = lama.rows.map((r) => r.id_produk);

        await client.query('DELETE FROM detail_pengeluaran WHERE id_pengeluaran = $1', [id]);
        if (produkLama.length > 0) {
            await client.query('DELETE FROM produk WHERE id = ANY($1)', [produkLama]);
        }

        let lastDetail = await maxNumber(client, 'detail_pengeluaran');
        let lastProduk = await maxNumber(client, 'produk');

        const rows = items.map((it) => ({
            ...it,
            subtotal: Math.round(it.harga_satuan * it.jumlah),
            idProduk: formatId('PRD', ++lastProduk, 3),
            idDetail: formatId('DTL', ++lastDetail, 4),
        }));
        const total = rows.reduce((sum, r) => sum + r.subtotal, 0);

        await client.query(
            `UPDATE pengeluaran
             SET total_harga = $1, tanggal_nota = $2, lampiran = $3, catatan = $4, nama_toko = $5
             WHERE id = $6`,
            [total, tanggal, lampiran || null, catatan || null, nama_toko || null, id]
        );

        for (const r of rows) {
            await client.query(
                `INSERT INTO produk (id, id_kategori, nama_barang, satuan_harga, jumlah_barang, subtotal)
                 VALUES ($1, $2, $3, $4, $5, $6)`,
                [r.idProduk, r.kategori_id, r.nama_barang, r.harga_satuan, r.jumlah, r.subtotal]
            );
            await client.query(
                `INSERT INTO detail_pengeluaran (id, id_pengeluaran, id_produk) VALUES ($1, $2, $3)`,
                [r.idDetail, id, r.idProduk]
            );
        }

        await client.query('COMMIT');

        const detail = await getExpenseDetail(id);
        return success(res, detail, 'Pengeluaran berhasil diubah');
    } catch (err) {
        await client.query('ROLLBACK');
        if (err.code === '23503') {
            // Bedakan pelanggaran FK kategori vs akun (user) yang sudah dihapus
            if (err.constraint === 'pengeluaran_id_user_fkey') {
                return error(res, 'Akun tidak valid, silakan login ulang', 401);
            }
            return error(res, 'Kategori tidak valid', 400);
        }
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    } finally {
        client.release();
    }
};

const deleteExpense = async (req, res) => {
    const { id } = req.params;
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const lama = await client.query(
            'SELECT id_produk FROM detail_pengeluaran WHERE id_pengeluaran = $1',
            [id]
        );
        const produkLama = lama.rows.map((r) => r.id_produk);

        const kepala = await client.query('SELECT lampiran FROM pengeluaran WHERE id = $1', [id]);

        // detail_pengeluaran ikut terhapus lewat ON DELETE CASCADE
        const hapus = await client.query('DELETE FROM pengeluaran WHERE id = $1', [id]);
        if (hapus.rowCount === 0) {
            await client.query('ROLLBACK');
            return error(res, 'Pengeluaran tidak ditemukan', 404);
        }

        if (produkLama.length > 0) {
            await client.query('DELETE FROM produk WHERE id = ANY($1)', [produkLama]);
        }

        await client.query('COMMIT');

        // Foto nota ikut dibersihkan supaya tidak menumpuk di uploads/
        const lampiran = kepala.rows[0] && kepala.rows[0].lampiran;
        if (lampiran && /^[A-Za-z0-9._-]{1,200}$/.test(lampiran)) {
            const dir = path.resolve(__dirname, '../../', process.env.UPLOAD_DIR || 'uploads');
            fs.unlink(path.join(dir, lampiran), () => {});
        }

        return success(res, null, 'Pengeluaran berhasil dihapus');
    } catch (err) {
        await client.query('ROLLBACK');
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    } finally {
        client.release();
    }
};

module.exports = { createExpense, getExpense, listExpenses, updateExpense, deleteExpense, scanExpense };