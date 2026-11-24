const pool = require('../config/db');

const getExpenseDetail = async (id) => {
    const head = await pool.query(
        `SELECT id, id_user, total_harga, lampiran, catatan, nama_toko,
            TO_CHAR(tanggal_nota, 'YYYY-MM-DD') AS tanggal
            FROM pengeluaran WHERE id = $1`,
        [id]
    );
    if (head.rows.length === 0) return null;

    const items = await pool.query(
        `SELECT d.id, p.nama_barang, p.satuan_harga, p.jumlah_barang, p.subtotal,
            p.id_kategori, k.nama_kategori
            FROM detail_pengeluaran d
            JOIN produk p ON p.id = d.id_produk
            JOIN kategori_barang k ON k.id = p.id_kategori
            WHERE d.id_pengeluaran = $1
            ORDER BY d.id`,
        [id]
    );

    const h = head.rows[0];
    return {
        id: h.id,
        tanggal: h.tanggal,
        nama_toko: h.nama_toko,
        total: Number(h.total_harga),
        lampiran: h.lampiran,
        catatan: h.catatan,
        dibuat_oleh: h.id_user,
        items: items.rows.map((r) => ({
            id: r.id,
            nama_barang: r.nama_barang,
            harga_satuan: Number(r.satuan_harga),
            jumlah: Number(r.jumlah_barang),
            subtotal: Number(r.subtotal),
            kategori_id: r.id_kategori,
            kategori: r.nama_kategori,
        })),
    };
};

module.exports = { getExpenseDetail };