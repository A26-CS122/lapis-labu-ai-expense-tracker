const Joi = require('joi');

const loginSchema = Joi.object({
    email: Joi.string()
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
        }),
    password: Joi.string().max(100).required().messages({
        'any.required': 'Password wajib diisi',
        'string.empty': 'Password tidak boleh kosong',
    }),
});

module.exports = { loginSchema };