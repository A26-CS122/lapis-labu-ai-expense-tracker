const Joi = require('joi');

const loginSchema = Joi.object({
    id_user: Joi.string().trim().max(50).required().messages({
        'any.required': 'ID user wajib diisi',
        'string.empty': 'ID user tidak boleh kosong',
    }),
    password: Joi.string().max(100).required().messages({
        'any.required': 'Password wajib diisi',
        'string.empty': 'Password tidak boleh kosong',
    }),
});

module.exports = { loginSchema };