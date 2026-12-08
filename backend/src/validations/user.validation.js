const Joi = require('joi');
const nama = Joi.string().trim().min(1).max(100).required().messages({
    'any.required': 'Nama wajib diisi',
    'string.empty': 'Nama tidak boleh kosong',
    'string.min': 'Nama tidak boleh kosong',
    'string.max': 'Nama maksimal 100 karakter',
});
const role = Joi.string().valid('Admin', 'Owner').required().messages({
    'any.required': 'Role wajib diisi',
    'any.only': 'Role harus Admin atau Owner',
    'string.empty': 'Role wajib diisi',
});
const password = Joi.string()
    .min(10)
    .max(100)
    .pattern(/^(?=.*[A-Za-z])(?=.*\d)/)
    .required()
    .messages({
    'any.required': 'Password wajib diisi',
    'string.empty': 'Password wajib diisi',
    'string.min': 'Password minimal 10 karakter dan harus memuat huruf serta angka',
    'string.pattern.base': 'Password harus memuat huruf dan angka',
    'string.max': 'Password maksimal 100 karakter',
});
const email = Joi.string()
    .trim()
    .lowercase()
    .max(100)
    .email({ tlds: { allow: false } })
    .required()
    .messages({
        'any.required': 'Email wajib diisi',
        'string.empty': 'Email wajib diisi',
        'string.max': 'Email maksimal 100 karakter',
        'string.email': 'Format email tidak valid',
    });
const status = Joi.string().valid('Aktif', 'Nonaktif').default('Aktif').messages({
    'any.only': 'Status harus Aktif atau Nonaktif',
    'string.empty': 'Status wajib diisi',
});
const createUserSchema = Joi.object({ nama, email, password, role, status });
const updateUserSchema = Joi.object({
    nama,
    email,
    role,
    status: status.required().messages({
        'any.required': 'Status wajib diisi',
        'string.empty': 'Status wajib diisi',
    }),
    password: Joi.string()
        .min(10)
        .max(100)
        .pattern(/^(?=.*[A-Za-z])(?=.*\d)/)
        .allow('', null)
        .messages({
            'string.min': 'Password minimal 10 karakter dan harus memuat huruf serta angka',
            'string.pattern.base': 'Password harus memuat huruf dan angka',
            'string.max': 'Password maksimal 100 karakter',
        }),
});
const resetPasswordSchema = Joi.object({
    password_baru: password.messages({
        'any.required': 'Password baru wajib diisi',
        'string.empty': 'Password baru wajib diisi',
        'string.min': 'Password minimal 10 karakter dan harus memuat huruf serta angka',
        'string.pattern.base': 'Password harus memuat huruf dan angka',
        'string.max': 'Password maksimal 100 karakter',
    }),
});
const listUserQuerySchema = Joi.object({
    q: Joi.string().trim().max(100).allow(''),
    role: Joi.string().valid('Admin', 'Owner').messages({
        'any.only': 'Role harus Admin atau Owner',
    }),
    status: Joi.string().valid('Aktif', 'Nonaktif').messages({
        'any.only': 'Status harus Aktif atau Nonaktif',
    }),
});
module.exports = { createUserSchema, updateUserSchema, resetPasswordSchema, listUserQuerySchema };
