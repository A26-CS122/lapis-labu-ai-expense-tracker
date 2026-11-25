const router = require('express').Router();
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const {
    updateProfileSchema,
    changePasswordSchema,
} = require('../validations/profile.validation');
const {
    getProfile,
    updateProfile,
    changePassword,
} = require('../controllers/profile.controller');

router.use(authenticate, authorize('Admin', 'Owner'));

router.get('/', getProfile);
router.put('/', validate(updateProfileSchema), updateProfile);
router.put('/password', validate(changePasswordSchema), changePassword);

module.exports = router;