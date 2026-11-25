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

const password = Joi.string().min(8).max(100).required().messages({
    'any.required': 'Password wajib diisi',
    'string.empty': 'Password wajib diisi',
    'string.min': 'Password minimal 8 karakter',
    'string.max': 'Password maksimal 100 karakter',
});

const createUserSchema = Joi.object({ nama, password, role });

const updateUserSchema = Joi.object({ nama, role });

const resetPasswordSchema = Joi.object({
    password_baru: password.messages({
        'any.required': 'Password baru wajib diisi',
        'string.empty': 'Password baru wajib diisi',
        'string.min': 'Password minimal 8 karakter',
        'string.max': 'Password maksimal 100 karakter',
    }),
});

module.exports = { createUserSchema, updateUserSchema, resetPasswordSchema };
