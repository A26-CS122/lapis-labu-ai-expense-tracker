const router = require('express').Router();
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const { getCategories } = require('../controllers/category.controller');

router.get('/', authenticate, authorize('Admin', 'Owner'), getCategories);

module.exports = router;