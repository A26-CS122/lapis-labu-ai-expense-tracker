const jwt = require('jsonwebtoken');
const { error } = require('../utils/response');

const authenticate = (req, res, next) => {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
        return error(res, 'Token tidak ditemukan, silakan login', 401);
    }

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (err) {
        return error(res, 'Token tidak valid atau sudah kedaluwarsa', 401);
    }
};

module.exports = authenticate;