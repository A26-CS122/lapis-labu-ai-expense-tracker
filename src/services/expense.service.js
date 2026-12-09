const fs = require('fs');
const path = require('path');
const pool = require('../config/db');
const POLA_LAMPIRAN = /^[A-Za-z0-9._-]{1,200}$/;
const dirUpload = () => path.resolve(__dirname, '../../', process.env.UPLOAD_DIR || 'uploads');
const storage = require('./storage.service');
const hapusLampiranJikaYatim = async (nama) => {
    if (!nama || !POLA_LAMPIRAN.test(nama)) return false;
    const dipakai = await pool.query('SELECT 1 FROM pengeluaran WHERE lampiran = $1 LIMIT 1', [nama]);
    if (dipakai.rows.length > 0) return false;
    const dir = dirUpload();
    const berkas = path.resolve(dir, nama);
    if (berkas !== path.join(dir, path.basename(nama))) return false;
    return storage.hapusLampiran(nama);
};
const infoLampiran = async (nama) => {
    if (!nama || !POLA_LAMPIRAN.test(nama)) return null;
    const format = path.extname(nama).slice(1).toUpperCase();
    try {
        const berkas = path.join(dirUpload(), nama);
        const stat = fs.statSync(berkas);
        if (stat.isFile()) return { nama, ukuran_byte: stat.size, format };
    } catch (err) {
        if (!storage.pakaiAwan()) return null;
    }
    const ukuran = await storage.infoAwan(nama);
    if (ukuran === null) return null;
    return { nama, ukuran_byte: ukuran, format };
};
const getExpenseDetail = async (id) => {
    const head = await pool.query(
        `SELECT p.id, p.id_user, p.total_harga, p.lampiran, p.catatan, p.nama_toko,
            TO_CHAR(p.tanggal_nota, 'YYYY-MM-DD') AS tanggal,
            u.nama AS nama_user
            FROM pengeluaran p
            LEFT JOIN "user" u ON u.id = p.id_user
            WHERE p.id = $1`,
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
        lampiran_info: await infoLampiran(h.lampiran),
        catatan: h.catatan,
        dibuat_oleh: { id: h.id_user, nama: h.nama_user },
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
module.exports = { getExpenseDetail, infoLampiran, dirUpload, POLA_LAMPIRAN, hapusLampiranJikaYatim };