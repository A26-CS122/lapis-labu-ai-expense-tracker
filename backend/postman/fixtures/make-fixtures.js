// Skrip sekali pakai: buat fixture unggah di postman/fixtures/ (dipakai collection Tes Minggu 2)
const fs = require('fs');
const path = require('path');

const dir = __dirname;
fs.mkdirSync(dir, { recursive: true });

// JPG & PNG asli minimal (1x1 piksel)
const jpg = Buffer.from(
  '/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0a' +
  'HBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPDs0NDT/wAALCAABAAEBAREA/8QAFAABAQAAAAAA' +
  'AAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/a' +
  'AAwDAQACEQMRAD8AmAA=', 'base64');
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==',
  'base64');

fs.writeFileSync(path.join(dir, 'valid.jpg'), jpg);
fs.writeFileSync(path.join(dir, 'valid.png'), png);

// Teks biasa yang dinamai .jpg
fs.writeFileSync(path.join(dir, 'palsu.jpg'), 'ini bukan gambar, hanya teks ZZ-TEST\n');

// PDF (header %PDF) yang dinamai .jpg
fs.writeFileSync(path.join(dir, 'dokumen.jpg'), '%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n');

// File JPG valid tapi lebih besar dari batas (default MAX_UPLOAD_MB=5)
const besar = Buffer.concat([jpg, Buffer.alloc(12 * 1024 * 1024, 0x00)]);
fs.writeFileSync(path.join(dir, 'besar.jpg'), besar);

for (const f of fs.readdirSync(dir)) {
  console.log(f, fs.statSync(path.join(dir, f)).size, 'byte');
}
