const { error } = require('../utils/response');

const validate = (schema) => (req, res, next) => {
    const { error: err, value } = schema.validate(req.body, {
        abortEarly: false,
        stripUnknown: true,
    });
    if (err) {
        const errors = err.details.map((d) => ({
            field: d.path.join('.'),
            message: d.message,
        }));
        return error(res, 'Validasi gagal', 400, errors);
    }
    req.body = value;
    next();
};

module.exports = validate;