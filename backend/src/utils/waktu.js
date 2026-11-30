// Utilitas tanggal berbasis zona WITA (Asia/Makassar, UTC+8).
// Semua aritmetika dilakukan pada string YYYY-MM-DD + UTC agar bebas pergeseran zona/DST.
const ZONA = 'Asia/Makassar';

const NAMA_BULAN = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const NAMA_HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

const keTanggal = (iso) => new Date(`${iso}T00:00:00Z`);
const keIso = (d) => d.toISOString().slice(0, 10);

// Tanggal hari ini menurut WITA
const hariIni = (sekarang = new Date()) =>
    sekarang.toLocaleDateString('en-CA', { timeZone: ZONA });

const tambahHari = (iso, n) => {
    const d = keTanggal(iso);
    d.setUTCDate(d.getUTCDate() + n);
    return keIso(d);
};

// Senin sampai Minggu pada minggu yang memuat `iso`
const rentangMinggu = (iso) => {
    const d = keTanggal(iso);
    const geser = (d.getUTCDay() + 6) % 7; // Senin = 0 ... Minggu = 6
    const dari = tambahHari(iso, -geser);
    return { dari, sampai: tambahHari(dari, 6) };
};

const rentangBulan = (iso) => {
    const [tahun, bulan] = iso.split('-').map(Number);
    const akhir = new Date(Date.UTC(tahun, bulan, 0)).getUTCDate(); // hari terakhir bulan
    return { dari: `${iso.slice(0, 7)}-01`, sampai: `${iso.slice(0, 7)}-${String(akhir).padStart(2, '0')}` };
};

const labelBulan = (iso) => {
    const [tahun, bulan] = iso.split('-').map(Number);
    return `${NAMA_BULAN[bulan - 1]} ${tahun}`;
};

const labelHari = (iso) => NAMA_HARI[keTanggal(iso).getUTCDay()];

// 7 tanggal menaik, berakhir di `iso`
const tujuhHariTerakhir = (iso) =>
    Array.from({ length: 7 }, (_, i) => tambahHari(iso, i - 6));

module.exports = {
    ZONA,
    hariIni,
    tambahHari,
    rentangMinggu,
    rentangBulan,
    labelBulan,
    labelHari,
    tujuhHariTerakhir,
};
