const multer = require('multer');
const { error } = require('../utils/response');

// Middleware 4 argumen, didaftarkan paling akhir di app.js
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return error(res, 'Format JSON tidak valid', 400);
    }

    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            const batas = Number(process.env.MAX_UPLOAD_MB) || 10;
            return error(res, `Ukuran foto melebihi batas ${batas} MB`, 413);
        }
        if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
            return error(res, 'Hanya boleh mengunggah satu foto pada field foto', 400);
        }
        return error(res, `Unggahan tidak valid: ${err.message}`, 400);
    }

    console.error(err);
    return error(res, 'Terjadi kesalahan pada server', 500);
};

module.exports = errorHandler;
