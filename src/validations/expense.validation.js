const Joi = require('joi');

const todayWIB = () =>
    new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });

const tanggal = Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .required()
    .custom((value, helpers) => {
        const d = new Date(`${value}T00:00:00Z`);
        if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) {
            return helpers.error('any.invalid');
        }
        if (value > todayWIB()) return helpers.error('date.future');
        return value;
    })
    .messages({
        'any.required': 'Tanggal wajib diisi',
        'string.empty': 'Tanggal wajib diisi',
        'string.pattern.base': 'Format tanggal harus YYYY-MM-DD',
        'any.invalid': 'Tanggal tidak valid',
        'date.future': 'Tanggal tidak boleh di masa depan',
    });

const itemSchema = Joi.object({
    nama_barang: Joi.string().trim().max(150).required().messages({
        'any.required': 'Nama barang wajib diisi',
        'string.empty': 'Nama barang wajib diisi',
    }),
    harga_satuan: Joi.number().integer().min(0).max(2147483647).required().messages({
        'any.required': 'Harga satuan wajib diisi',
        'number.base': 'Harga satuan harus berupa angka',
        'number.integer': 'Harga satuan harus bilangan bulat',
        'number.min': 'Harga satuan tidak boleh negatif',
    }),
    jumlah: Joi.number().greater(0).max(99999999).precision(2).required().messages({
        'any.required': 'Jumlah wajib diisi',
        'number.base': 'Jumlah harus berupa angka',
        'number.greater': 'Jumlah harus lebih dari 0',
    }),
    kategori_id: Joi.string().trim().max(50).required().messages({
        'any.required': 'Kategori wajib dipilih',
        'string.empty': 'Kategori wajib dipilih',
    }),
});

const createExpenseSchema = Joi.object({
    tanggal,
    nama_toko: Joi.string().trim().max(150).allow('', null),
    catatan: Joi.string().trim().max(1000).allow('', null),
    lampiran: Joi.string().trim().max(500).allow('', null),
    items: Joi.array().items(itemSchema).min(1).required().messages({
        'any.required': 'Item pengeluaran wajib diisi',
        'array.min': 'Minimal ada 1 item pengeluaran',
        'array.base': 'Item pengeluaran harus berupa daftar',
    }),
});

module.exports = { createExpenseSchema };