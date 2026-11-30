const Joi = require('joi');

const updateReminderSchema = Joi.object({
    reminderEnabled: Joi.boolean().required().messages({
        'any.required': 'reminderEnabled wajib diisi',
        'boolean.base': 'reminderEnabled harus berupa boolean',
    }),
});

module.exports = { updateReminderSchema };
