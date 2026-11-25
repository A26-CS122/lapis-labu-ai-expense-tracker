const router = require('express').Router();
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const { getCategories, getCategory } = require('../controllers/category.controller');

router.get('/', authenticate, authorize('Admin', 'Owner'), getCategories);
router.get('/:id', authenticate, authorize('Admin', 'Owner'), getCategory);

module.exports = router;