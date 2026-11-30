const pool = require('../config/db');
const waktu = require('../utils/waktu');

// ponytail: status "sudah dibaca" dan pengingat disimpan di memori proses.
// Restart server mengembalikan semuanya ke awal. Naikkan ke tabel DB kalau harus persisten.
const dibaca = new Set();
const pengingat = new Map();
const BATAS_JAM_PENGINGAT = 20; // pukul 20.00 WITA

const jamWita = (sekarang = new Date()) =>
    Number(sekarang.toLocaleString('en-GB', { timeZone: waktu.ZONA, hour: '2-digit', hour12: false }));

const rupiah = (nilai) => `Rp${new Intl.NumberFormat('id-ID').format(Number(nilai) || 0)}`;

const kunci = (idUser, id) => `${idUser}|${id}`;

const pengingatAktif = (idUser) => pengingat.get(idUser) !== false;

const setPengingat = (idUser, aktif) => {
    pengingat.set(idUser, Boolean(aktif));
    return pengingatAktif(idUser);
};

const tandaiDibaca = (idUser, daftar) => {
    daftar.forEach((item) => dibaca.add(kunci(idUser, item.id)));
};

// Notifikasi dihitung dari data yang sudah ada, tidak disimpan di tabel baru.
const daftarNotifikasi = async (idUser, sekarang = new Date()) => {
    const hari = waktu.hariIni(sekarang);
    const kemarin = waktu.tambahHari(hari, -1);

    const [hariIni, kemarinLalu] = await Promise.all([
        pool.query(
            `SELECT COUNT(*)::int AS jumlah,
                    COUNT(*) FILTER (WHERE lampiran IS NULL)::int AS tanpa_lampiran
             FROM pengeluaran WHERE tanggal_nota = $1::date`,
            [hari]
        ),
        pool.query(
            `SELECT COUNT(*)::int AS jumlah, COALESCE(SUM(total_harga), 0) AS total
             FROM pengeluaran WHERE tanggal_nota = $1::date`,
            [kemarin]
        ),
    ]);

    const sekarangIni = hariIni.rows[0];
    const lalu = kemarinLalu.rows[0];
    const items = [];

    if (pengingatAktif(idUser) && jamWita(sekarang) >= BATAS_JAM_PENGINGAT && sekarangIni.jumlah === 0) {
        items.push({
            id: `NTF-PENGINGAT-${hari}`,
            type: 'reminder',
            title: 'Waktunya Catat Pengeluaran Hari Ini',
            message: 'Belum ada pengeluaran tercatat hari ini. Catat transaksi sebelum tutup toko.',
            timeLabel: 'Hari ini, 20.00',
        });
    }

    if (sekarangIni.tanpa_lampiran > 0) {
        items.push({
            id: `NTF-STRUK-${hari}`,
            type: 'receipt',
            title: 'Lengkapi Bukti Nota',
            message: `Masih ada ${sekarangIni.tanpa_lampiran} pengeluaran hari ini tanpa foto nota.`,
            timeLabel: 'Hari ini',
        });
    }

    if (lalu.jumlah > 0) {
        items.push({
            id: `NTF-REKAP-${kemarin}`,
            type: 'summary',
            title: 'Rekap Pengeluaran Kemarin',
            message: `Kemarin tercatat ${lalu.jumlah} nota dengan total ${rupiah(lalu.total)}.`,
            timeLabel: 'Kemarin, 20.00',
        });
    }

    return {
        items: items.map((item) => ({ ...item, read: dibaca.has(kunci(idUser, item.id)) })),
        reminderEnabled: pengingatAktif(idUser),
    };
};

module.exports = { daftarNotifikasi, tandaiDibaca, setPengingat };
