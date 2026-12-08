const router = require('express').Router();
const validate = require('../middlewares/validate');
const loginLimiter = require('../middlewares/loginLimiter');
const { loginSchema } = require('../validations/auth.validation');
const { login } = require('../controllers/auth.controller');
router.post('/login', loginLimiter, validate(loginSchema), login);
module.exports = router;
