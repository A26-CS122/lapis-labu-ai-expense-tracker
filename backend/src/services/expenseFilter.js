const susunFilter = (q) => {
    const { search, dari, sampai, tahun, bulan, minggu, hari, kategori_id } = q;
    const conditions = [];
    const params = [];
    const add = (sql, value) => {
        params.push(value);
        conditions.push(sql.replaceAll('?', `$${params.length}`));
    };
    if (search) {
        const kata = `%${search.replace(/[\\%_]/g, '\\$&')}%`;
        add(
            `(p.nama_toko ILIKE ? OR p.id ILIKE ? OR p.catatan ILIKE ? OR EXISTS (
               SELECT 1 FROM detail_pengeluaran d
               JOIN produk pr ON pr.id = d.id_produk
               WHERE d.id_pengeluaran = p.id AND pr.nama_barang ILIKE ?))`,
            kata
        );
    }
    if (dari) add('p.tanggal_nota >= ?::date', dari);
    if (sampai) add('p.tanggal_nota <= ?::date', sampai);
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
    return { where: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '', params };
};

module.exports = { susunFilter };