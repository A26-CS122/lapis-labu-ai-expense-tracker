const multer = require('multer');
const { error } = require('../utils/response');

const MAX_MB = Number(process.env.MAX_UPLOAD_MB) || 5;

// memoryStorage: buffer diperiksa magic bytes dulu, baru ditulis ke disk oleh controller
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_MB * 1024 * 1024, files: 1 },
});

const uploadFoto = upload.single('foto');

const isJpeg = (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
const isPng = (b) =>
    b.length >= 8 &&
    b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 &&
    b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a;

// Tidak percaya mimetype/ekstensi dari klien; cek isi file
const validateImage = (req, res, next) => {
    if (!req.file) {
        return error(res, 'Foto nota wajib diunggah (field: foto)', 400);
    }
    const buf = req.file.buffer;
    if (isJpeg(buf)) {
        req.detected = { ext: 'jpg', tipe: 'image/jpeg' };
    } else if (isPng(buf)) {
        req.detected = { ext: 'png', tipe: 'image/png' };
    } else {
        return error(res, 'File harus berupa gambar JPG atau PNG', 400);
    }
    next();
};

module.exports = { uploadFoto, validateImage };
