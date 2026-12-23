const Joi = require('joi');
const waktu = require('../utils/waktu');
const todayWIB = () => waktu.hariIni();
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
    harga_satuan: Joi.number().integer().min(1).max(2147483647).required().messages({
        'any.required': 'Harga satuan wajib diisi',
        'number.base': 'Harga satuan harus berupa angka',
        'number.integer': 'Harga satuan harus bilangan bulat',
        'number.min': 'Harga satuan harus lebih dari 0',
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
    lampiran: Joi.string()
        .trim()
        .pattern(/^[A-Za-z0-9._-]{1,200}$/)
        .allow('', null)
        .messages({
            'string.pattern.base': 'Nama lampiran tidak valid',
        }),
    items: Joi.array().items(itemSchema).min(1).required().messages({
        'any.required': 'Item pengeluaran wajib diisi',
        'array.min': 'Minimal ada 1 item pengeluaran',
        'array.base': 'Item pengeluaran harus berupa daftar',
    }),
});
const listExpenseQuerySchema = Joi.object({
    search: Joi.string().trim().max(100).allow(''),
    dari: Joi.string()
        .pattern(/^\d{4}-\d{2}-\d{2}$/)
        .custom((value, helpers) => {
            const d = new Date(`${value}T00:00:00Z`);
            if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) {
                return helpers.error('any.invalid');
            }
            return value;
        })
        .messages({
            'string.pattern.base': 'Format tanggal harus YYYY-MM-DD',
            'any.invalid': 'Tanggal tidak valid',
        }),
    sampai: Joi.string()
        .pattern(/^\d{4}-\d{2}-\d{2}$/)
        .custom((value, helpers) => {
            const d = new Date(`${value}T00:00:00Z`);
            if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) {
                return helpers.error('any.invalid');
            }
            return value;
        })
        .messages({
            'string.pattern.base': 'Format tanggal harus YYYY-MM-DD',
            'any.invalid': 'Tanggal tidak valid',
        }),
    tahun: Joi.number().integer().min(2000).max(2100).messages({
        'number.base': 'Tahun harus berupa angka',
        'number.min': 'Tahun tidak valid',
        'number.max': 'Tahun tidak valid',
    }),
    bulan: Joi.number().integer().min(1).max(12).messages({
        'number.base': 'Bulan harus berupa angka',
        'number.min': 'Bulan harus 1 sampai 12',
        'number.max': 'Bulan harus 1 sampai 12',
    }),
    minggu: Joi.number().integer().min(1).max(53).messages({
        'number.base': 'Minggu harus berupa angka',
        'number.min': 'Minggu harus 1 sampai 53',
        'number.max': 'Minggu harus 1 sampai 53',
    }),
    hari: Joi.string()
        .pattern(/^\d{4}-\d{2}-\d{2}$/)
        .custom((value, helpers) => {
            const d = new Date(`${value}T00:00:00Z`);
            if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) {
                return helpers.error('any.invalid');
            }
            return value;
        })
        .messages({
            'string.pattern.base': 'Format hari harus YYYY-MM-DD',
            'any.invalid': 'Tanggal tidak valid',
        }),
    kategori_id: Joi.string().trim().max(50),
    page: Joi.number().integer().min(1).default(1).messages({
        'number.base': 'Page harus berupa angka',
        'number.min': 'Page minimal 1',
    }),
    limit: Joi.number().integer().min(1).max(100).default(10).messages({
        'number.base': 'Limit harus berupa angka',
        'number.min': 'Limit minimal 1',
        'number.max': 'Limit maksimal 100',
    }),
});
const klasifikasiSchema = Joi.object({
    teks_barang: Joi.string().trim().min(1).max(200).required().messages({
        'any.required': 'Teks barang wajib diisi',
        'string.empty': 'Teks barang tidak boleh kosong',
        'string.min': 'Teks barang tidak boleh kosong',
        'string.max': 'Teks barang maksimal 200 karakter',
    }),
});
const insightQuerySchema = Joi.object({
    bulan: Joi.string()
        .pattern(/^\d{4}-(0[1-9]|1[0-2])$/)
        .messages({
            'string.pattern.base': 'Format bulan harus YYYY-MM',
        }),
});
const rekapTahunanQuerySchema = Joi.object({
    year: Joi.number().integer().min(2000).max(2100).messages({
        'number.base': 'Tahun harus berupa angka',
        'number.integer': 'Tahun harus bilangan bulat',
        'number.min': 'Tahun tidak valid',
        'number.max': 'Tahun tidak valid',
    }),
    kategori_id: Joi.string().trim().max(50),
});
const eksporQuerySchema = listExpenseQuerySchema.keys({
    format: Joi.string().valid('csv', 'pdf').default('csv').messages({
        'any.only': 'Format harus csv atau pdf',
    }),
});
module.exports = {
    createExpenseSchema,
    listExpenseQuerySchema,
    klasifikasiSchema,
    insightQuerySchema,
    rekapTahunanQuerySchema,
    eksporQuerySchema,
};