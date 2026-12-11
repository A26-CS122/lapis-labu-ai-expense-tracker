const fs = require('fs');
const path = require('path');
const pool = require('../config/db');
const waktu = require('../utils/waktu');
const berkasSimpan = path.resolve(__dirname, '../../data/notifikasi.json');
const muat = () => {
    try {
        const isi = JSON.parse(fs.readFileSync(berkasSimpan, 'utf8'));
        return {
            dibaca: new Set(Array.isArray(isi.dibaca) ? isi.dibaca : []),
            pengingat: new Map(Array.isArray(isi.pengingat) ? isi.pengingat : []),
        };
    } catch (err) {
        return { dibaca: new Set(), pengingat: new Map() };
    }
};
const tersimpan = muat();
const dibaca = tersimpan.dibaca;
const terkirim = new Map();
const pengingat = tersimpan.pengingat;
const simpanKeDisk = () => {
    try {
        fs.mkdirSync(path.dirname(berkasSimpan), { recursive: true });
        fs.writeFileSync(
            berkasSimpan,
            JSON.stringify({ dibaca: [...dibaca], pengingat: [...pengingat] })
        );
    } catch (err) {
        console.error('Gagal menyimpan status notifikasi:', err.message);
    }
};
const JAM_PENGINGAT_BAWAAN = 20; 
const envSudahPeringat = new Set();
const batasJamPengingat = () => {
    const mentah = process.env.NOTIF_JAM_PENGINGAT;
    if (mentah === undefined || String(mentah).trim() === '') return JAM_PENGINGAT_BAWAAN;
    const angka = Number(mentah);
    if (!Number.isInteger(angka) || angka < 0 || angka > 23) {
        if (!envSudahPeringat.has(mentah)) {
            console.warn(`NOTIF_JAM_PENGINGAT "${mentah}" tidak valid, memakai ${JAM_PENGINGAT_BAWAAN}`);
            envSudahPeringat.add(mentah);
        }
        return JAM_PENGINGAT_BAWAAN;
    }
    return angka;
};
const jamWita = (sekarang = new Date()) =>
    Number(sekarang.toLocaleString('en-GB', { timeZone: waktu.ZONA, hour: '2-digit', hour12: false }));
const rupiah = (nilai) => `Rp${new Intl.NumberFormat('id-ID').format(Number(nilai) || 0)}`;
const kunci = (idUser, id) => `${idUser}|${id}`;
const pengingatAktif = (idUser) => pengingat.get(idUser) !== false;
const setPengingat = (idUser, aktif) => {
    pengingat.set(idUser, Boolean(aktif));
    simpanKeDisk();
    return pengingatAktif(idUser);
};
const tandaiDibaca = (idUser, daftar) => {
    daftar.forEach((item) => dibaca.add(kunci(idUser, item.id)));
    simpanKeDisk();
};
const daftarNotifikasi = async (idUser, sekarang = new Date()) => {
    const hari = waktu.hariIni(sekarang);
    const kemarin = waktu.tambahHari(hari, -1);
    const [hariIni, kemarinLalu] = await Promise.all([
        pool.query(
            `SELECT COUNT(*)::int AS jumlah,
                    COUNT(*) FILTER (WHERE lampiran IS NULL)::int AS tanpa_lampiran
             FROM pengeluaran WHERE tanggal_nota = $1::date AND id_user = $2`,
            [hari, idUser]
        ),
        pool.query(
            `SELECT COUNT(*)::int AS jumlah, COALESCE(SUM(total_harga), 0) AS total
             FROM pengeluaran WHERE tanggal_nota = $1::date AND id_user = $2`,
            [kemarin, idUser]
        ),
    ]);
    const sekarangIni = hariIni.rows[0];
    const lalu = kemarinLalu.rows[0];
    const items = [];
    if (pengingatAktif(idUser) && jamWita(sekarang) >= batasJamPengingat() && sekarangIni.jumlah === 0) {
        items.push({
            id: `NTF-PENGINGAT-${hari}`,
            type: 'reminder',
            title: 'Waktunya Catat Pengeluaran Hari Ini',
            message: 'Belum ada pengeluaran tercatat hari ini. Catat transaksi sebelum tutup toko.',
            timeLabel: `Hari ini, ${String(batasJamPengingat()).padStart(2, '0')}.00`,
            dibuat_pada: terkirim.get(kunci(idUser, `NTF-PENGINGAT-${hari}`)) || null,
        });
    }
    if (sekarangIni.tanpa_lampiran > 0) {
        items.push({
            id: `NTF-STRUK-${hari}`,
            type: 'receipt',
            title: 'Lengkapi Bukti Nota',
            message: `Masih ada ${sekarangIni.tanpa_lampiran} pengeluaran hari ini tanpa foto nota.`,
            timeLabel: waktu.labelWaktu(sekarang),
            dibuat_pada: terkirim.get(kunci(idUser, `NTF-STRUK-${hari}`)) || null,
        });
    }
    if (lalu.jumlah > 0) {
        items.push({
            id: `NTF-REKAP-${kemarin}`,
            type: 'summary',
            title: 'Rekap Pengeluaran Kemarin',
            message: `Kemarin tercatat ${lalu.jumlah} nota dengan total ${rupiah(lalu.total)}.`,
            timeLabel: waktu.labelWaktu(sekarang),
            dibuat_pada: terkirim.get(kunci(idUser, `NTF-REKAP-${kemarin}`)) || null,
        });
    }
    return {
        items: items.map((item) => ({ ...item, read: dibaca.has(kunci(idUser, item.id)) })),
        reminderEnabled: pengingatAktif(idUser),
    };
};
const jalankanPenjadwal = async (sekarang = new Date()) => {
    if (jamWita(sekarang) < batasJamPengingat()) return 0;
    const hari = waktu.hariIni(sekarang);
    const hasil = await pool.query(
        `SELECT u.id FROM "user" u WHERE u.status = 'Aktif'
         AND NOT EXISTS (SELECT 1 FROM pengeluaran p WHERE p.tanggal_nota = $1::date AND p.id_user = u.id)`,
        [hari]
    );
    let baru = 0;
    for (const baris of hasil.rows) {
        if (!pengingatAktif(baris.id)) continue;
        const k = kunci(baris.id, `NTF-PENGINGAT-${hari}`);
        if (terkirim.has(k)) continue;
        terkirim.set(k, sekarang.toISOString());
        baru += 1;
    }
    return baru;
};

const pengatur = setInterval(() => {
    jalankanPenjadwal().catch((err) => console.error(err));
}, 60 * 1000);
pengatur.unref();

module.exports = { daftarNotifikasi, tandaiDibaca, setPengingat, jalankanPenjadwal, terkirim };
