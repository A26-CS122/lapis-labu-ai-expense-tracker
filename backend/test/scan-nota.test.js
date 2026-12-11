// Uji regresi: foto yang bukan nota (AI menjawab sukses tapi hasil kosong) harus
// dilaporkan sebagai gagal baca, bukan "Nota berhasil dibaca".
// Jalankan: node --test backend/test/scan-nota.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');

require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

// Stub layanan AI: balas sukses dengan hasil kosong atau nota valid.
let jawaban = 'kosong';
const gambarKosong = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
const gambarNota = Buffer.from([0xff, 0xd8, 0xff, 0xe1]);

const stub = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    if (req.url === '/api/scan-nota') {
        const isi =
            jawaban === 'kosong'
                ? {
                    status: 'success',
                    data: {
                        nama_toko: 'Tidak Terbaca',
                        tanggal_nota: '',
                        subtotal: 0,
                        total_nominal: 0,
                        kategori_rekomendasi: 'Lainnya',
                        items: [],
                    },
                }
                : {
                    status: 'success',
                    data: {
                        nama_toko: 'Toko Bahan Kue',
                        tanggal_nota: '2026-12-11',
                        subtotal: 92000,
                        total_nominal: 92000,
                        kategori_rekomendasi: 'Bahan Baku',
                        items: [
                            { nama_barang: 'Labu Kuning', jumlah: 5, harga_satuan: 15000, total_harga: 75000 },
                        ],
                    },
                };
        res.end(JSON.stringify(isi));
        return;
    }
    res.end(JSON.stringify({ status: 'success', data: { kategori_prediksi: 'Lainnya' } }));
});

let server;
let asal;
let aiServer;
let aiUrl;
let direktoriFoto;

test.before(async () => {
    await new Promise((s) => stub.listen(0, s));
    aiUrl = `http://127.0.0.1:${stub.address().port}`;
    process.env.AI_SERVICE_URL = aiUrl;
    const app = require('../src/app');
    server = app.listen(0);
    await new Promise((selesai) => server.once('listening', selesai));
    asal = `http://127.0.0.1:${server.address().port}`;
    direktoriFoto = fs.mkdtempSync(path.join(os.tmpdir(), 'nota-uji-'));
});

test.after(async () => {
    await new Promise((selesai) => server.close(selesai));
    await new Promise((selesai) => stub.close(selesai));
    fs.rmSync(direktoriFoto, { recursive: true, force: true });
});

const token = async () => {
    const res = await fetch(`${asal}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin@lapislabu.test', password: 'admin123' }),
    });
    assert.strictEqual(res.status, 200, 'login admin harus berhasil');
    return (await res.json()).data.token;
};

const pindai = async (gambar) => {
    const form = new FormData();
    form.append('receipt', new Blob([gambar], { type: 'image/jpeg' }), 'nota.jpg');
    const res = await fetch(`${asal}/api/v1/expenses/scan`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${await token()}` },
        body: form,
    });
    return { status: res.status, isi: await res.json() };
};

test('foto bukan nota: AI sukses tapi kosong -> status failed + pesan', async () => {
    jawaban = 'kosong';
    const { status, isi } = await pindai(gambarKosong);
    assert.strictEqual(status, 200);
    assert.strictEqual(isi.data.hasil_ai.status, 'failed');
    assert.match(isi.data.hasil_ai.pesan, /tidak terbaca/i);
    assert.match(isi.message, /gagal dibaca otomatis/i);
});

test('nota valid: status tetap success', async () => {
    jawaban = 'valid';
    const { isi } = await pindai(gambarNota);
    assert.strictEqual(isi.data.hasil_ai.status, 'success');
    assert.strictEqual(isi.data.hasil_ai.items.length, 1);
});
