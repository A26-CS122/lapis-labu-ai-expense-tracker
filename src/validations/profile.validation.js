const Joi = require('joi');
const updateProfileSchema = Joi.object({
    nama: Joi.string().trim().min(1).max(100).required().messages({
        'any.required': 'Nama wajib diisi',
        'string.empty': 'Nama tidak boleh kosong',
        'string.min': 'Nama tidak boleh kosong',
        'string.max': 'Nama maksimal 100 karakter',
    }),
});
const changePasswordSchema = Joi.object({
    password_lama: Joi.string().max(100).required().messages({
        'any.required': 'Password lama wajib diisi',
        'string.empty': 'Password lama wajib diisi',
    }),
    password_baru: Joi.string()
        .min(10)
        .max(100)
        .pattern(/^(?=.*[A-Za-z])(?=.*\d)/)
        .invalid(Joi.ref('password_lama'))
        .required()
        .messages({
            'any.required': 'Password baru wajib diisi',
            'string.empty': 'Password baru wajib diisi',
            'string.min': 'Password minimal 10 karakter dan harus memuat huruf serta angka',
            'string.pattern.base': 'Password harus memuat huruf dan angka',
            'string.max': 'Password maksimal 100 karakter',
            'any.invalid': 'Password baru tidak boleh sama dengan password lama',
        }),
});
module.exports = { updateProfileSchema, changePasswordSchema };
