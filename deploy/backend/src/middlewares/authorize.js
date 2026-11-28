const { error } = require('../utils/response');

const authorize = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return error(res, 'Anda tidak memiliki akses ke fitur ini', 403);
    }
    next();
};

module.exports = authorize;