const ZONA = 'Asia/Makassar';
const NAMA_BULAN = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const NAMA_HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const keTanggal = (iso) => new Date(`${iso}T00:00:00Z`);
const keIso = (d) => d.toISOString().slice(0, 10);
const hariIni = (sekarang = new Date()) =>
    sekarang.toLocaleDateString('en-CA', { timeZone: ZONA });
const tambahHari = (iso, n) => {
    const d = keTanggal(iso);
    d.setUTCDate(d.getUTCDate() + n);
    return keIso(d);
};
const rentangMinggu = (iso) => {
    const d = keTanggal(iso);
    const geser = (d.getUTCDay() + 6) % 7; 
    const dari = tambahHari(iso, -geser);
    return { dari, sampai: tambahHari(dari, 6) };
};
const rentangBulan = (iso) => {
    const [tahun, bulan] = iso.split('-').map(Number);
    const akhir = new Date(Date.UTC(tahun, bulan, 0)).getUTCDate(); 
    return { dari: `${iso.slice(0, 7)}-01`, sampai: `${iso.slice(0, 7)}-${String(akhir).padStart(2, '0')}` };
};
const labelBulan = (iso) => {
    const [tahun, bulan] = iso.split('-').map(Number);
    return `${NAMA_BULAN[bulan - 1]} ${tahun}`;
};
const labelHari = (iso) => NAMA_HARI[keTanggal(iso).getUTCDay()];
const tujuhHariTerakhir = (iso) =>
    Array.from({ length: 7 }, (_, i) => tambahHari(iso, i - 6));
const jamSekarang = (sekarang = new Date()) =>
    sekarang.toLocaleTimeString('en-GB', { timeZone: ZONA, hour12: false, hour: '2-digit', minute: '2-digit' });
const labelWaktu = (sekarang = new Date()) => {
    const hari = hariIni(sekarang);
    const kemarin = tambahHari(hari, -1);
    const jam = jamSekarang(sekarang).replace(':', '.');
    if (hari === hariIni()) return `Hari ini, ${jam}`;
    if (hari === kemarin) return `Kemarin, ${jam}`;
    return `${hari} ${jam}`;
};
module.exports = {
    ZONA,
    hariIni,
    tambahHari,
    rentangMinggu,
    rentangBulan,
    labelBulan,
    labelHari,
    tujuhHariTerakhir,
    jamSekarang,
    labelWaktu,
};
