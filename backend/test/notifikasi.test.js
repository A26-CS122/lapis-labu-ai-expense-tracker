// Uji regresi: CORS harus mengizinkan PATCH, dan pengaturan notifikasi harus tersimpan.
// Jalankan: node --test backend/test/notifikasi.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
process.env.CORS_ORIGIN = 'https://lapis-labu-ai-expense-tracker.vercel.app';
const app = require('../src/app');

const BERKAS = path.resolve(__dirname, '../data/notifikasi.json');
const ORIGIN = process.env.CORS_ORIGIN;

let server;
let asal;
let cadangan;

test.before(async () => {
    cadangan = fs.existsSync(BERKAS) ? fs.readFileSync(BERKAS, 'utf8') : null;
    server = app.listen(0);
    await new Promise((selesai) => server.once('listening', selesai));
    asal = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
    await new Promise((selesai) => server.close(selesai));
    if (cadangan === null) {
        fs.rmSync(BERKAS, { force: true });
    } else {
        fs.writeFileSync(BERKAS, cadangan);
    }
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

test('preflight PATCH diizinkan untuk origin frontend', async () => {
    const res = await fetch(`${asal}/api/v1/notifications/read`, {
        method: 'OPTIONS',
        headers: {
            Origin: ORIGIN,
            'Access-Control-Request-Method': 'PATCH',
            'Access-Control-Request-Headers': 'authorization,content-type',
        },
    });
    const izin = res.headers.get('access-control-allow-methods') || '';
    assert.strictEqual(res.headers.get('access-control-allow-origin'), ORIGIN);
    assert.match(izin, /PATCH/, `PATCH harus ada di allow-methods, dapat: ${izin}`);
});

test('preflight PATCH ditolak untuk origin asing', async () => {
    const res = await fetch(`${asal}/api/v1/notifications/read`, {
        method: 'OPTIONS',
        headers: {
            Origin: 'https://jahat.example',
            'Access-Control-Request-Method': 'PATCH',
        },
    });
    assert.strictEqual(res.headers.get('access-control-allow-origin'), null);
});

test('tandai semua dibaca tersimpan di server', async () => {
    const t = await token();
    const res = await fetch(`${asal}/api/v1/notifications/read`, {
        method: 'PATCH',
        headers: { Origin: ORIGIN, Authorization: `Bearer ${t}` },
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.headers.get('access-control-allow-origin'), ORIGIN);

    const daftar = await (
        await fetch(`${asal}/api/v1/notifications`, { headers: { Authorization: `Bearer ${t}` } })
    ).json();
    assert.ok(daftar.data.items.length > 0, 'butuh minimal satu notifikasi untuk diuji');
    assert.ok(
        daftar.data.items.every((item) => item.read === true),
        'semua notifikasi harus bertanda sudah dibaca'
    );
});

test('pengaturan pengingat tersimpan di server', async () => {
    const t = await token();
    for (const nilai of [false, true]) {
        const res = await fetch(`${asal}/api/v1/notifications/settings`, {
            method: 'PATCH',
            headers: { Origin: ORIGIN, Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ reminderEnabled: nilai }),
        });
        assert.strictEqual(res.status, 200);
        const isi = await res.json();
        assert.strictEqual(isi.data.reminderEnabled, nilai);

        const daftar = await (
            await fetch(`${asal}/api/v1/notifications`, { headers: { Authorization: `Bearer ${t}` } })
        ).json();
        assert.strictEqual(daftar.data.reminderEnabled, nilai, 'nilai harus bertahan setelah dibaca ulang');
    }
});
