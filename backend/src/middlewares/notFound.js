const { error } = require('../utils/response');

const notFound = (req, res) => error(res, 'Endpoint tidak ditemukan', 404);

module.exports = notFound;
