const router = require('express').Router();
const validate = require('../middlewares/validate');
const loginLimiter = require('../middlewares/loginLimiter');
const authenticate = require('../middlewares/authenticate');
const { loginSchema } = require('../validations/auth.validation');
const { login, logout } = require('../controllers/auth.controller');
router.post('/login', loginLimiter, validate(loginSchema), login);
router.post('/logout', authenticate, logout);
module.exports = router;
