const fs = require('fs');
const path = require('path');

const dirUpload = () => path.resolve(__dirname, '../../', process.env.UPLOAD_DIR || 'uploads');
const alamatAwan = () => (process.env.SUPABASE_URL || '').replace(/\/rest\/v1\/?$/, '');
const kunci = () => process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const bucket = () => process.env.STORAGE_BUCKET_NAME || 'gambar_nota';
const pakaiAwan = () => Boolean(alamatAwan() && kunci());
const alamatObjek = (nama) => `${alamatAwan()}/storage/v1/object/${bucket()}/${encodeURIComponent(nama)}`;

const simpanLampiran = async (nama, buffer, tipe) => {
    if (!pakaiAwan()) {
        const dir = dirUpload();
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, nama), buffer);
        return 'lokal';
    }
    const hasil = await fetch(alamatObjek(nama), {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${kunci()}`,
            'Content-Type': tipe,
            'x-upsert': 'true',
        },
        body: buffer,
    });
    if (!hasil.ok) throw new Error(`Gagal menyimpan lampiran ke penyimpanan: ${hasil.status}`);
    return 'awan';
};

const bacaLampiran = async (nama) => {
    if (!pakaiAwan()) return null;
    const hasil = await fetch(alamatObjek(nama), { headers: { Authorization: `Bearer ${kunci()}` } });
    if (!hasil.ok) return null;
    return Buffer.from(await hasil.arrayBuffer());
};

const infoAwan = async (nama) => {
    const hasil = await fetch(`${alamatAwan()}/storage/v1/object/list/${bucket()}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${kunci()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ prefix: '', search: nama, limit: 10 }),
    });
    if (!hasil.ok) return null;
    const daftar = await hasil.json();
    const ketemu = daftar.find((o) => o.name === nama);
    if (!ketemu) return null;
    return ketemu.metadata ? ketemu.metadata.size : 0;
};

const hapusLampiran = async (nama) => {
    if (!pakaiAwan()) {
        try {
            fs.unlinkSync(path.join(dirUpload(), nama));
            return true;
        } catch (err) {
            if (err.code !== 'ENOENT') console.error('Gagal menghapus lampiran:', err.message);
            return false;
        }
    }
    const hasil = await fetch(alamatObjek(nama), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${kunci()}` },
    });
    return hasil.ok;
};

module.exports = { pakaiAwan, simpanLampiran, bacaLampiran, infoAwan, hapusLampiran, dirUpload };
