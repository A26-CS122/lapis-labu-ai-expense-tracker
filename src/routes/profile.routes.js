const router = require('express').Router();
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const { getProfile } = require('../controllers/profile.controller');

router.get('/', authenticate, authorize('Admin', 'Owner'), getProfile);

module.exports = router;