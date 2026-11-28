const { error } = require('../utils/response');

// Express 5: req.query tidak bisa ditimpa, jadi hasil validasi disimpan di req.validatedQuery
const validateQuery = (schema) => (req, res, next) => {
    const { error: err, value } = schema.validate(req.query, {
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
    req.validatedQuery = value;
    next();
};

module.exports = validateQuery;