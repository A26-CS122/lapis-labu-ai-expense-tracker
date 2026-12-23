const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const pool = require('../config/db');
const { success, error } = require('../utils/response');
const {
    getExpenseDetail,
    dirUpload,
    POLA_LAMPIRAN,
    hapusLampiranJikaYatim,
} = require('../services/expense.service');
const { maxNumber, formatId } = require('../utils/id');
const { susunFilter } = require('../services/expenseFilter');
const { buatPdf } = require('../utils/pdf');
const ai = require('../services/ai.service');
const ds = require('../services/ds.service');
const waktu = require('../utils/waktu');
const storage = require('../services/storage.service');
// Nama berkas diambil dari sidik isi foto, bukan acak. Foto nota yang sama akan
// menghasilkan nama yang sama, sehingga pencatatan ganda bisa dikenali walau
// pengguna mengunggahnya dua kali. Tanggal tidak ikut di nama karena akan
// membuat foto yang sama lolos bila diunggah pada hari berbeda.
const simpanFoto = async (req) => {
    const sidik = crypto.createHash('sha256').update(req.file.buffer).digest('hex').slice(0, 16);
    const lampiran = `nota-${sidik}.${req.detected.ext}`;
    await storage.simpanLampiran(lampiran, req.file.buffer, req.detected.tipe);
    return { lampiran, tipe: req.detected.tipe, ukuran_byte: req.file.size };
};
const uploadExpense = async (req, res) => {
    try {
        return success(res, await simpanFoto(req), 'Foto nota berhasil diunggah');
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};
// Nota dianggap benar-benar terbaca hanya jika ada barang atau nominal yang terisi.
// Layanan AI tetap membalas 'success' walau fotonya bukan nota, jadi hasil kosong
// harus diperlakukan sebagai gagal baca supaya pengguna diminta foto ulang atau isi manual.
const notaKosong = (hasil) => {
    if (!hasil) return true;
    const items = Array.isArray(hasil.daftar_barang) ? hasil.daftar_barang : [];
    if (items.length > 0) return false;
    if (Number(hasil.total_nominal) > 0) return false;
    return true;
};
const scanExpense = async (req, res) => {
    try {
        const foto = await simpanFoto(req);
        const mulai = Date.now();
        let hasil = null;
        let status = 'success';
        let pesan = null;
        try {
            hasil = await ai.scanNota(req.file.buffer, req.detected.tipe);
            if (notaKosong(hasil)) {
                status = 'failed';
                pesan = 'Gagal dibaca: gambar sepertinya bukan nota. Silakan ambil ulang atau isi manual.';
            }
        } catch (err) {
            status = err.status === 'timeout' ? 'timeout' : 'failed';
            pesan = err.message;
            console.error('Pindai nota gagal:', err.message);
        }
        try {
            await ai.catatLog({
                idUser: req.user.id,
                lampiran: foto.lampiran,
                hasil,
                status,
                pesanError: pesan,
                durasiMs: Date.now() - mulai,
            });
        } catch (err) {
            console.error('Gagal mencatat ai_logs:', err.message);
        }
        const data = {
            ...foto,
            hasil_ai: status === 'success' ? { status, ...hasil } : { status, pesan },
        };
        return success(
            res,
            data,
            status === 'success'
                ? 'Nota berhasil dibaca'
                : 'Foto tersimpan, nota gagal dibaca otomatis. Silakan isi manual.'
        );
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};
const klasifikasiExpense = async (req, res) => {
    try {
        const kategori = await ai.klasifikasi(req.body.teks_barang);
        return success(res, { kategori_prediksi: kategori }, 'Kategori berhasil diprediksi');
    } catch (err) {
        if (err instanceof ai.AiError) {
            return error(res, err.message, err.status === 'timeout' ? 503 : 502);
        }
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};
const unduhLampiran = async (req, res) => {
    try {
        const hasil = await pool.query('SELECT lampiran FROM pengeluaran WHERE id = $1', [req.params.id]);
        if (hasil.rows.length === 0) return error(res, 'Pengeluaran tidak ditemukan', 404);
        const lampiran = hasil.rows[0].lampiran;
        if (!lampiran || !POLA_LAMPIRAN.test(lampiran)) {
            return error(res, 'Lampiran tidak ditemukan', 404);
        }
        const dir = dirUpload();
        const berkas = path.resolve(dir, lampiran);
        const lokalAda = berkas === path.join(dir, path.basename(lampiran)) && fs.existsSync(berkas);
        if (!lokalAda && !storage.pakaiAwan()) {
            return error(res, 'Lampiran tidak ditemukan', 404);
        }
        const ext = path.extname(lampiran).slice(1).toLowerCase();
        const tipe = ext === 'png' ? 'image/png' : 'image/jpeg';
        const disposisi = req.query.unduh === '1' ? 'attachment' : 'inline';
        res.setHeader('Content-Type', tipe);
        res.setHeader('Content-Disposition', `${disposisi}; filename="${lampiran}"`);
        res.setHeader('X-Content-Type-Options', 'nosniff');
        const awan = lokalAda ? null : await storage.bacaLampiran(lampiran);
        if (lokalAda) return fs.createReadStream(berkas).pipe(res);
        if (!awan) return error(res, 'Lampiran tidak ditemukan', 404);
        res.setHeader('Content-Length', awan.length);
        return res.end(awan);
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};
const rekapTahunanExpense = async (req, res) => {
    try {
        const { year, kategori_id } = req.validatedQuery;
        const tahun = year || Number(waktu.hariIni().slice(0, 4));
        const dari = `${tahun}-01-01`;
        const sampai = `${tahun}-12-31`;
        const params = [dari, sampai];
        let filterKategori = '';
        if (kategori_id) {
            params.push(kategori_id);
            filterKategori = ` AND EXISTS (
                SELECT 1 FROM detail_pengeluaran d
                JOIN produk pr ON pr.id = d.id_produk
                WHERE d.id_pengeluaran = p.id AND pr.id_kategori = $${params.length})`;
        }
        const [totalResult, laluResult, bulananResult, kategoriResult] = await Promise.all([
            pool.query(
                `SELECT COALESCE(SUM(p.total_harga), 0) AS total, COUNT(p.id) AS jumlah
                 FROM pengeluaran p
                 WHERE p.tanggal_nota BETWEEN $1::date AND $2::date${filterKategori}`,
                params
            ),
            pool.query(
                `SELECT COALESCE(SUM(p.total_harga), 0) AS total
                 FROM pengeluaran p
                 WHERE p.tanggal_nota BETWEEN ($1::date - INTERVAL '1 year')::date
                                          AND ($2::date - INTERVAL '1 year')::date${filterKategori}`,
                params
            ),
            pool.query(
                `SELECT b.bulan,
                        COALESCE(SUM(p.total_harga), 0) AS total,
                        COUNT(p.id) AS jumlah_transaksi
                 FROM generate_series(1, 12) AS b(bulan)
                 LEFT JOIN pengeluaran p
                        ON EXTRACT(MONTH FROM p.tanggal_nota) = b.bulan
                       AND p.tanggal_nota BETWEEN $1::date AND $2::date${filterKategori}
                 GROUP BY b.bulan
                 ORDER BY b.bulan`,
                params
            ),
            pool.query(
                `WITH baris AS (
                     SELECT p.id, p.total_harga, pr.id_kategori, pr.subtotal,
                            SUM(pr.subtotal) OVER (PARTITION BY p.id) AS total_subtotal
                     FROM detail_pengeluaran d
                     JOIN produk pr ON pr.id = d.id_produk
                     JOIN pengeluaran p ON p.id = d.id_pengeluaran
                     WHERE p.tanggal_nota BETWEEN $1::date AND $2::date${filterKategori}
                 )
                 SELECT id_kategori AS kategori_id,
                        k.nama_kategori AS kategori,
                        ROUND(SUM(total_harga * COALESCE(subtotal, 0) / NULLIF(total_subtotal, 0))) AS total
                 FROM baris
                 JOIN kategori_barang k ON k.id = baris.id_kategori
                 GROUP BY baris.id_kategori, k.nama_kategori
                 HAVING ROUND(SUM(total_harga * COALESCE(subtotal, 0) / NULLIF(total_subtotal, 0))) > 0
                 ORDER BY ROUND(SUM(total_harga * COALESCE(subtotal, 0) / NULLIF(total_subtotal, 0))) DESC,
                          baris.id_kategori`,
                params
            ),
        ]);
        const total = Number(totalResult.rows[0].total);
        const totalLalu = Number(laluResult.rows[0].total);
        const totalKategori = kategoriResult.rows.reduce((n, r) => n + Number(r.total), 0);
        return success(
            res,
            {
                periode: { year: tahun, dari, sampai },
                total,
                jumlah_transaksi: Number(totalResult.rows[0].jumlah),
                rata_rata_per_bulan: Math.round(total / 12),
                bulanan: bulananResult.rows.map((r) => ({
                    bulan: Number(r.bulan),
                    total: Number(r.total),
                    jumlah_transaksi: Number(r.jumlah_transaksi),
                })),
                rekap_kategori: kategoriResult.rows.map((r) => ({
                    kategori_id: r.kategori_id,
                    kategori: r.kategori,
                    total: Number(r.total),
                    persen: persen(Number(r.total), totalKategori),
                })),
                pembanding: { tahun_lalu: totalLalu, selisih: total - totalLalu },
            },
            'Rekap tahunan berhasil diambil'
        );
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};
// Nota dikenali dari foto nota itu sendiri: satu foto nota hanya boleh dipakai
// untuk satu pencatatan. Toko, tanggal, atau barang yang sama tetap boleh
// dicatat lagi karena itu bisa nota yang berbeda.
const cariNotaKembar = async (client, lampiran, kecualiId = null) => {
    const isiLampiran = String(lampiran || '').trim();
    if (!isiLampiran) return null;
    const kembar = await client.query(
        `SELECT p.id, p.tanggal_nota, p.nama_toko
           FROM pengeluaran p
          WHERE TRIM(COALESCE(p.lampiran, '')) = $1
            AND ($2::varchar IS NULL OR p.id <> $2::varchar)
          LIMIT 1`,
        [isiLampiran, kecualiId]
    );
    if (kembar.rows.length === 0) return null;
    const lama = kembar.rows[0];
    const tanggal = new Date(lama.tanggal_nota).toLocaleDateString('en-CA', { timeZone: waktu.ZONA });
    const [tahun, , hari] = tanggal.split('-').map(Number);
    const toko = lama.nama_toko ? ` di ${lama.nama_toko}` : '';
    return `Foto nota ini sudah pernah disimpan sebagai pengeluaran ${lama.id} pada ${hari} ${waktu.labelBulan(tanggal).split(' ')[0]} ${tahun}${toko}. Satu foto nota hanya boleh dicatat sekali; periksa daftar pengeluaran atau pakai foto nota yang berbeda.`;
};
const createExpense = async (req, res) => {
    const { tanggal, nama_toko, catatan, lampiran, items } = req.body;
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        await client.query('SELECT pg_advisory_xact_lock(7001)');
        const duplikat = await cariNotaKembar(client, lampiran);
        if (duplikat) {
            await client.query('ROLLBACK');
            return error(res, duplikat, 409);
        }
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
        const { search, dari, sampai, tahun, bulan, minggu, hari, kategori_id, page, limit } =
            req.validatedQuery;
        if (dari && sampai && sampai < dari) {
            return error(res, 'Tanggal akhir tidak boleh sebelum tanggal awal', 400);
        }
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
        const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
        // 'terbaru' = urutan input (id), dipakai Beranda; default tetap urut tanggal untuk laporan.
        const urutTerbaru = req.query.urut === 'terbaru';
        const urutan = urutTerbaru ? 'p.id DESC' : 'p.tanggal_nota DESC, p.id DESC';
        const countResult = await pool.query(
            `SELECT COUNT(*) AS jumlah FROM pengeluaran p ${where}`,
            params
        );
        const totalData = Number(countResult.rows[0].jumlah);
        const ringkasanResult = await pool.query(
            `SELECT COALESCE(SUM(p.total_harga), 0) AS total, COUNT(*) AS jumlah
             FROM pengeluaran p ${where}`,
            params
        );
        const rekapResult = await pool.query(
            `WITH baris AS (
                SELECT p.id, p.total_harga, pr.id_kategori, pr.subtotal,
                       SUM(pr.subtotal) OVER (PARTITION BY p.id) AS total_subtotal
                FROM detail_pengeluaran d
                JOIN produk pr ON pr.id = d.id_produk
                JOIN pengeluaran p ON p.id = d.id_pengeluaran
                ${where}
            )
            SELECT id_kategori AS kategori_id,
                   k.nama_kategori AS kategori,
                   ROUND(SUM(total_harga * COALESCE(subtotal, 0) / NULLIF(total_subtotal, 0))) AS total
            FROM baris
            JOIN kategori_barang k ON k.id = baris.id_kategori
             GROUP BY baris.id_kategori, k.nama_kategori
             HAVING ROUND(SUM(total_harga * COALESCE(subtotal, 0) / NULLIF(total_subtotal, 0))) > 0
             ORDER BY baris.id_kategori`,
            params
        );
        const offset = (page - 1) * limit;
        const dataResult = await pool.query(
            `SELECT p.id,
                    TO_CHAR(p.tanggal_nota, 'YYYY-MM-DD') AS tanggal,
                    p.nama_toko,
                    p.total_harga,
                    p.id_user,
                    u.nama AS nama_user,
                    (SELECT COUNT(*) FROM detail_pengeluaran d
                      WHERE d.id_pengeluaran = p.id) AS jumlah_barang,
                    ARRAY(
                      SELECT DISTINCT k.nama_kategori
                      FROM detail_pengeluaran d
                      JOIN produk pr ON pr.id = d.id_produk
                      JOIN kategori_barang k ON k.id = pr.id_kategori
                      WHERE d.id_pengeluaran = p.id
                      ORDER BY k.nama_kategori
                    ) AS kategori
             FROM pengeluaran p
             LEFT JOIN "user" u ON u.id = p.id_user
             ${where}
             ORDER BY ${urutan}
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
                jumlah_barang: Number(r.jumlah_barang),
                dibuat_oleh: { id: r.id_user, nama: r.nama_user },
            })),
            ringkasan: {
                total: Number(ringkasanResult.rows[0].total),
                jumlah_transaksi: Number(ringkasanResult.rows[0].jumlah),
            },
            rekap_kategori: rekapResult.rows.map((r) => ({
                kategori_id: r.kategori_id,
                kategori: r.kategori,
                total: Number(r.total),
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
const ringkasanExpense = async (req, res) => {
    try {
        const hari = waktu.hariIni();
        const minggu = waktu.rentangMinggu(hari);
        const bulan = waktu.rentangBulan(hari);
        const totalResult = await pool.query(
            `SELECT COALESCE(SUM(total_harga) FILTER (WHERE tanggal_nota = $1::date), 0) AS hari_ini,
                    COALESCE(SUM(total_harga) FILTER (WHERE tanggal_nota BETWEEN $2::date AND $3::date), 0) AS minggu_ini,
                    COALESCE(SUM(total_harga) FILTER (WHERE tanggal_nota BETWEEN $4::date AND $5::date), 0) AS bulan_ini
             FROM pengeluaran
             WHERE tanggal_nota BETWEEN LEAST($1::date, $2::date, $4::date)
                                    AND GREATEST($1::date, $3::date, $5::date)`,
            [hari, minggu.dari, minggu.sampai, bulan.dari, bulan.sampai]
        );
        const tujuh = waktu.tujuhHariTerakhir(hari);
        const grafikResult = await pool.query(
            `SELECT TO_CHAR(tanggal_nota, 'YYYY-MM-DD') AS tanggal, SUM(total_harga) AS total
             FROM pengeluaran
             WHERE tanggal_nota BETWEEN $1::date AND $2::date
             GROUP BY tanggal_nota`,
            [tujuh[0], tujuh[6]]
        );
        const petaGrafik = new Map(grafikResult.rows.map((r) => [r.tanggal, Number(r.total)]));
        const kategoriResult = await pool.query(
            `WITH baris AS (
                 SELECT p.id, p.total_harga, pr.id_kategori, pr.subtotal,
                        SUM(pr.subtotal) OVER (PARTITION BY p.id) AS total_subtotal
                 FROM detail_pengeluaran d
                 JOIN produk pr ON pr.id = d.id_produk
                 JOIN pengeluaran p ON p.id = d.id_pengeluaran
                 WHERE p.tanggal_nota BETWEEN $1::date AND $2::date
             )
             SELECT id_kategori AS kategori_id,
                    k.nama_kategori AS kategori,
                    ROUND(SUM(total_harga * COALESCE(subtotal, 0) / NULLIF(total_subtotal, 0))) AS total
             FROM baris
             JOIN kategori_barang k ON k.id = baris.id_kategori
             GROUP BY baris.id_kategori, k.nama_kategori
             HAVING ROUND(SUM(total_harga * COALESCE(subtotal, 0) / NULLIF(total_subtotal, 0))) > 0
             ORDER BY ROUND(SUM(total_harga * COALESCE(subtotal, 0) / NULLIF(total_subtotal, 0))) DESC,
                      baris.id_kategori
             LIMIT 1`,
            [bulan.dari, bulan.sampai]
        );
        const terbaruResult = await pool.query(
            `SELECT p.id,
                    TO_CHAR(p.tanggal_nota, 'YYYY-MM-DD') AS tanggal,
                    p.nama_toko,
                    p.total_harga,
                    p.id_user,
                    u.nama AS nama_user,
                    (SELECT COUNT(*) FROM detail_pengeluaran d
                      WHERE d.id_pengeluaran = p.id) AS jumlah_barang
             FROM pengeluaran p
             LEFT JOIN "user" u ON u.id = p.id_user
             WHERE p.tanggal_nota = $1::date
             ORDER BY p.id DESC`,
            [hari]
        );
        const top = kategoriResult.rows[0];
        return success(
            res,
            {
                periode: {
                    hari_ini: hari,
                    minggu_dari: minggu.dari,
                    minggu_sampai: minggu.sampai,
                    bulan_dari: bulan.dari,
                    bulan_sampai: bulan.sampai,
                    bulan_label: waktu.labelBulan(hari),
                },
                total: {
                    hari_ini: Number(totalResult.rows[0].hari_ini),
                    minggu_ini: Number(totalResult.rows[0].minggu_ini),
                    bulan_ini: Number(totalResult.rows[0].bulan_ini),
                },
                grafik_7_hari: tujuh.map((tanggal) => ({
                    tanggal,
                    hari: waktu.labelHari(tanggal),
                    total: petaGrafik.get(tanggal) || 0,
                })),
                kategori_teratas: top
                    ? { kategori_id: top.kategori_id, kategori: top.kategori, total: Number(top.total) }
                    : null,
                terbaru: terbaruResult.rows.map((r) => ({
                    id: r.id,
                    tanggal: r.tanggal,
                    nama_toko: r.nama_toko,
                    total: Number(r.total_harga),
                    jumlah_barang: Number(r.jumlah_barang),
                    dibuat_oleh: { id: r.id_user, nama: r.nama_user },
                })),
            },
            'Ringkasan pengeluaran berhasil diambil'
        );
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};
const rupiah = (nilai) => `Rp${new Intl.NumberFormat('id-ID').format(Math.round(Number(nilai) || 0))}`;
const persen = (bagian, total) => (total > 0 ? Math.round((bagian / total) * 1000) / 10 : 0);
const URUTAN_HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const insightExpense = async (req, res) => {
    try {
        const bulan = req.query.bulan || waktu.hariIni().slice(0, 7);
        const rentang = waktu.rentangBulan(`${bulan}-01`);
        const [kategoriResult, harianResult] = await Promise.all([
            pool.query(
                `WITH baris AS (
                     SELECT p.id, p.total_harga, pr.id_kategori, pr.subtotal,
                            SUM(pr.subtotal) OVER (PARTITION BY p.id) AS total_subtotal
                     FROM detail_pengeluaran d
                     JOIN produk pr ON pr.id = d.id_produk
                     JOIN pengeluaran p ON p.id = d.id_pengeluaran
                     WHERE p.tanggal_nota BETWEEN $1::date AND $2::date
                 )
                 SELECT id_kategori AS kategori_id,
                        k.nama_kategori AS kategori,
                        ROUND(SUM(total_harga * COALESCE(subtotal, 0) / NULLIF(total_subtotal, 0))) AS total
                 FROM baris
                 JOIN kategori_barang k ON k.id = baris.id_kategori
                 GROUP BY baris.id_kategori, k.nama_kategori
                 ORDER BY ROUND(SUM(total_harga * COALESCE(subtotal, 0) / NULLIF(total_subtotal, 0))) DESC,
                          baris.id_kategori`,
                [rentang.dari, rentang.sampai]
            ),
            pool.query(
                `SELECT TO_CHAR(tanggal_nota, 'YYYY-MM-DD') AS tanggal, SUM(total_harga) AS total
                 FROM pengeluaran
                 WHERE tanggal_nota BETWEEN $1::date AND $2::date
                 GROUP BY tanggal_nota
                 ORDER BY tanggal_nota`,
                [rentang.dari, rentang.sampai]
            ),
        ]);
        const totalKategori = kategoriResult.rows.reduce((n, r) => n + Number(r.total), 0);
        const kategori = kategoriResult.rows.map((r) => ({
            kategori_id: r.kategori_id,
            kategori: r.kategori,
            total: Number(r.total),
            persen: persen(Number(r.total), totalKategori),
        }));
        const teratas = kategori[0] || null;
        const harian = harianResult.rows.map((r) => ({ tanggal: r.tanggal, total: Number(r.total) }));
        const petaMinggu = new Map();
        const petaHari = new Map();
        harian.forEach((r) => {
            const m = waktu.rentangMinggu(r.tanggal);
            if (!petaMinggu.has(m.dari)) petaMinggu.set(m.dari, { dari: m.dari, sampai: m.sampai, total: 0 });
            petaMinggu.get(m.dari).total += r.total;
            const label = waktu.labelHari(r.tanggal);
            if (!petaHari.has(label)) petaHari.set(label, { hari: label, jumlah_hari: 0, total: 0 });
            const h = petaHari.get(label);
            h.jumlah_hari += 1;
            h.total += r.total;
        });
        const mingguan = [...petaMinggu.values()].sort((a, b) => a.dari.localeCompare(b.dari));
        const perHari = URUTAN_HARI.filter((h) => petaHari.has(h)).map((h) => {
            const s = petaHari.get(h);
            return { hari: h, jumlah_hari: s.jumlah_hari, rata_rata: Math.round(s.total / s.jumlah_hari) };
        });
        const hariTermahal = [...perHari].sort((a, b) => b.rata_rata - a.rata_rata)[0] || null;
        let prediksi = null;
        let prediksiStatus = 'tidak_dikonfigurasi';
        let prediksiPesan = 'Layanan prediksi belum dikonfigurasi (DS_SERVICE_URL kosong)';
        if (harian.length > 0) {
            try {
                prediksi = await ds.prediksi({
                    periode: { dari: rentang.dari, sampai: rentang.sampai },
                    harian,
                    mingguan,
                    kategori,
                });
                prediksiStatus = 'success';
                prediksiPesan = null;
            } catch (err) {
                prediksiStatus = err.status || 'failed';
                prediksiPesan = err.message;
            }
        } else {
            prediksiStatus = 'tidak_ada_data';
            prediksiPesan = 'Belum ada pengeluaran pada periode ini';
        }
        const rekomendasi = [];
        if (teratas) {
            rekomendasi.push(
                `Pengeluaran terbesar ada di kategori ${teratas.kategori} (${teratas.persen}% dari total periode, ${rupiah(teratas.total)}).`
            );
        }
        if (hariTermahal) {
            const sebelumnya = URUTAN_HARI[(URUTAN_HARI.indexOf(hariTermahal.hari) + 6) % 7];
            rekomendasi.push(
                `Rata-rata pengeluaran tertinggi jatuh pada hari ${hariTermahal.hari} (${rupiah(hariTermahal.rata_rata)}). Siapkan dana kas sejak hari ${sebelumnya}.`
            );
        }
        if (mingguan.length >= 2) {
            const rataMinggu = mingguan.reduce((n, m) => n + m.total, 0) / mingguan.length;
            const akhir = mingguan[mingguan.length - 1];
            const beda = rataMinggu > 0 ? Math.round(((akhir.total - rataMinggu) / rataMinggu) * 1000) / 10 : 0;
            if (beda > 10) {
                rekomendasi.push(
                    `Minggu terakhir (${akhir.dari} s.d. ${akhir.sampai}) ${beda}% di atas rata-rata mingguan. Periksa apakah ada belanja partai besar.`
                );
            } else if (beda < -10) {
                rekomendasi.push(
                    `Minggu terakhir (${akhir.dari} s.d. ${akhir.sampai}) ${Math.abs(beda)}% di bawah rata-rata mingguan.`
                );
            } else {
                rekomendasi.push('Minggu terakhir masih mendekati rata-rata mingguan, ritme belanja stabil.');
            }
        }
        if (prediksi) {
            rekomendasi.push(`Perkiraan pengeluaran periode berikutnya ${rupiah(prediksi.prediksi_total)}.`);
        }
        return success(
            res,
            {
                periode: {
                    dari: rentang.dari,
                    sampai: rentang.sampai,
                    label: waktu.labelBulan(`${bulan}-01`),
                    jumlah_nota: harian.length,
                },
                kategori,
                kategori_teratas: teratas,
                hari: perHari,
                hari_termahal: hariTermahal,
                mingguan,
                rekomendasi,
                prediksi: { status: prediksiStatus, pesan: prediksiPesan, hasil: prediksi },
            },
            'Insight pengeluaran berhasil diambil'
        );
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
        await client.query('SELECT pg_advisory_xact_lock(7001)');
        const ada = await client.query('SELECT lampiran FROM pengeluaran WHERE id = $1', [id]);
        if (ada.rows.length === 0) {
            await client.query('ROLLBACK');
            return error(res, 'Pengeluaran tidak ditemukan', 404);
        }
        const lampiranLama = ada.rows[0].lampiran;
        // Saat menyunting, foto yang sama boleh tetap dipakai nota itu sendiri,
        // tetapi tidak boleh dipakai nota lain.
        if (String(lampiran || '').trim() && String(lampiran || '').trim() !== String(lampiranLama || '').trim()) {
            const duplikat = await cariNotaKembar(client, lampiran, id);
            if (duplikat) {
                await client.query('ROLLBACK');
                return error(res, duplikat, 409);
            }
        }
        const lama = await client.query(
            'SELECT id_produk FROM detail_pengeluaran WHERE id_pengeluaran = $1',
            [id]
        );
        const produkLama = lama.rows.map((r) => r.id_produk);
        await client.query('DELETE FROM detail_pengeluaran WHERE id_pengeluaran = $1', [id]);
        if (produkLama.length > 0) {
            // Produk bisa dipakai nota lain: hapus hanya yang sudah tidak dirujuk.
            await client.query(
                `DELETE FROM produk pr WHERE pr.id = ANY($1)
                 AND NOT EXISTS (SELECT 1 FROM detail_pengeluaran d WHERE d.id_produk = pr.id)`,
                [produkLama]
            );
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
        if (lampiranLama && lampiranLama !== lampiran) {
            await hapusLampiranJikaYatim(lampiranLama);
        }
        const detail = await getExpenseDetail(id);
        return success(res, detail, 'Pengeluaran berhasil diubah');
    } catch (err) {
        await client.query('ROLLBACK');
        if (err.code === '23503') {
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
        const hapus = await client.query('DELETE FROM pengeluaran WHERE id = $1', [id]);
        if (hapus.rowCount === 0) {
            await client.query('ROLLBACK');
            return error(res, 'Pengeluaran tidak ditemukan', 404);
        }
        if (produkLama.length > 0) {
            // Produk bisa dipakai nota lain: hapus hanya yang sudah tidak dirujuk.
            await client.query(
                `DELETE FROM produk pr WHERE pr.id = ANY($1)
                 AND NOT EXISTS (SELECT 1 FROM detail_pengeluaran d WHERE d.id_produk = pr.id)`,
                [produkLama]
            );
        }
        await client.query('COMMIT');
        const lampiranLama = kepala.rows[0] && kepala.rows[0].lampiran;
        if (lampiranLama) await hapusLampiranJikaYatim(lampiranLama);
        return success(res, null, 'Pengeluaran berhasil dihapus');
    } catch (err) {
        await client.query('ROLLBACK');
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    } finally {
        client.release();
    }
};
const BATAS_EKSPOR = 5000;

const eksporExpense = async (req, res) => {
    try {
        const q = req.validatedQuery;
        if (q.dari && q.sampai && q.sampai < q.dari) {
            return error(res, 'Tanggal akhir tidak boleh sebelum tanggal awal', 400);
        }
        const { where, params } = susunFilter(q);
        const hasil = await pool.query(
            `SELECT p.id,
                    TO_CHAR(p.tanggal_nota, 'YYYY-MM-DD') AS tanggal,
                    p.nama_toko,
                    p.total_harga,
                    p.catatan,
                    u.nama AS nama_user
             FROM pengeluaran p
             JOIN "user" u ON u.id = p.id_user
             ${where}
             ORDER BY p.tanggal_nota, p.id
             LIMIT ${BATAS_EKSPOR}`,
            params
        );
        const total = hasil.rows.reduce((s, b) => s + Number(b.total_harga), 0);
        const format = q.format === 'pdf' ? 'pdf' : 'csv';
        if (format === 'csv') {
            const sel = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
            const baris = [
                ['ID', 'Tanggal', 'Toko', 'Total', 'Catatan', 'Dicatat oleh'].join(';'),
                ...hasil.rows.map((b) =>
                    [b.id, b.tanggal, b.nama_toko, b.total_harga, b.catatan, b.nama_user].map(sel).join(';')
                ),
                ['TOTAL', '', '', total, '', ''].map(sel).join(';'),
            ];
            const isi = Buffer.from('\uFEFF' + baris.join('\r\n'), 'utf-8');
            res.set('Content-Type', 'text/csv; charset=utf-8');
            res.set('Content-Disposition', `attachment; filename="pengeluaran-${waktu.hariIni()}.csv"`);
            return res.send(isi);
        }
        const barisPdf = hasil.rows.map(
            (b) => `${b.tanggal}  ${b.id}  ${b.nama_toko} - Rp${Number(b.total_harga).toLocaleString('id-ID')} (${b.nama_user})`
        );
        const dokumen = buatPdf(
            'Laporan Pengeluaran - Lapis Labu Samarinda',
            `${hasil.rows.length} transaksi, total Rp${total.toLocaleString('id-ID')} - dicetak ${waktu.hariIni()}`,
            'Tanggal / ID / Toko / Total / Pencatat',
            barisPdf
        );
        res.set('Content-Type', 'application/pdf');
        res.set('Content-Disposition', `attachment; filename="pengeluaran-${waktu.hariIni()}.pdf"`);
        return res.send(dokumen);
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};

module.exports = {
    createExpense,
    getExpense,
    listExpenses,
    updateExpense,
    deleteExpense,
    scanExpense,
    uploadExpense,
    klasifikasiExpense,
    unduhLampiran,
    ringkasanExpense,
    rekapTahunanExpense,
    insightExpense,

    eksporExpense,
};