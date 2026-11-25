const router = require('express').Router();
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const {
    createUserSchema,
    updateUserSchema,
    resetPasswordSchema,
} = require('../validations/user.validation');
const {
    listUsers,
    getUser,
    createUser,
    updateUser,
    resetPassword,
    deleteUser,
} = require('../controllers/user.controller');

router.use(authenticate, authorize('Owner'));

router.get('/', listUsers);
router.post('/', validate(createUserSchema), createUser);
router.get('/:id', getUser);
router.put('/:id', validate(updateUserSchema), updateUser);
router.put('/:id/password', validate(resetPasswordSchema), resetPassword);
router.delete('/:id', deleteUser);

module.exports = router;
