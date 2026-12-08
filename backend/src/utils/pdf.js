const LEBAR = 595;
const TINGGI = 842;
const MARGIN = 40;
const BARIS_MAKS = 48;

const ascii = (teks) =>
    String(teks ?? '')
        .replace(/[–—]/g, '-')
        .replace(/[""]/g, '"')
        .replace(/[^\x20-\x7E]/g, '?');

const escape = (teks) => ascii(teks).replace(/([()\\])/g, '\\$1');

const potong = (teks, maks) => (teks.length > maks ? `${teks.slice(0, maks - 1)}…`.replace('…', '~') : teks);

const buatPdf = (judul, subjudul, kepala, baris) => {
    const halaman = [];
    let isi = [];
    const mulaiHalaman = () => {
        isi = [];
        isi.push('BT', `/F1 14 Tf 1 0 0 1 ${MARGIN} ${TINGGI - MARGIN - 10} Tm`, `(${escape(judul)}) Tj`, 'ET');
        isi.push('BT', `/F1 9 Tf 1 0 0 1 ${MARGIN} ${TINGGI - MARGIN - 26} Tm`, `(${escape(subjudul)}) Tj`, 'ET');
        isi.push('BT', `/F1 8 Tf 1 0 0 1 ${MARGIN} ${TINGGI - MARGIN - 44} Tm`, `(${escape(kepala)}) Tj`, 'ET');
        return TINGGI - MARGIN - 58;
    };
    let y = mulaiHalaman();
    for (const b of baris) {
        if (y < MARGIN + 20) {
            halaman.push(isi);
            y = mulaiHalaman();
        }
        isi.push('BT', `/F1 8 Tf 1 0 0 1 ${MARGIN} ${y} Tm`, `(${escape(potong(b, 118))}) Tj`, 'ET');
        y -= 14;
    }
    halaman.push(isi);

    const objek = [];
    const nomorHalaman = [];
    const totalHalaman = halaman.length;
    const indeksKatalog = 1;
    const indeksFont = 2;
    objek[indeksKatalog] = '<< /Type /Catalog /Pages 3 0 R >>';
    objek[indeksFont] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';

    const anak = [];
    halaman.forEach((isiHalaman, i) => {
        const noObjek = objek.length;
        const noIsi = noObjek + 1;
        anak.push(`${noObjek} 0 R`);
        objek[noObjek] =
            `<< /Type /Page /Parent 3 0 R /MediaBox [0 0 ${LEBAR} ${TINGGI}] ` +
            `/Resources << /Font << /F1 ${indeksFont} 0 R >> >> /Contents ${noIsi} 0 R >>`;
        const aliran = [
            ...isiHalaman,
            'BT',
            `/F1 7 Tf 1 0 0 1 ${LEBAR - MARGIN - 60} ${MARGIN - 14} Tm`,
            `(Halaman ${i + 1} dari ${totalHalaman}) Tj`,
            'ET',
        ].join('\n');
        objek[noIsi] = `<< /Length ${Buffer.byteLength(aliran)} >>\nstream\n${aliran}\nendstream`;
    });

    objek[3] = `<< /Type /Pages /Kids [${anak.join(' ')}] /Count ${totalHalaman} >>`;

    let keluaran = '%PDF-1.4\n';
    const posisi = [];
    for (let i = 1; i < objek.length; i += 1) {
        posisi[i] = Buffer.byteLength(keluaran);
        keluaran += `${i} 0 obj\n${objek[i]}\nendobj\n`;
    }
    const awalXref = Buffer.byteLength(keluaran);
    keluaran += `xref\n0 ${objek.length}\n0000000000 65535 f \n`;
    for (let i = 1; i < objek.length; i += 1) {
        keluaran += `${String(posisi[i]).padStart(10, '0')} 00000 n \n`;
    }
    keluaran += `trailer\n<< /Size ${objek.length} /Root ${indeksKatalog} 0 R >>\nstartxref\n${awalXref}\n%%EOF`;
    return Buffer.from(keluaran, 'latin1');
};

module.exports = { buatPdf, ascii, escape, BARIS_MAKS };