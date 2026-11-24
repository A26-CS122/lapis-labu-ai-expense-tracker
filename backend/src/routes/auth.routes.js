const router = require('express').Router();
const validate = require('../middlewares/validate');
const { loginSchema } = require('../validations/auth.validation');
const { login } = require('../controllers/auth.controller');

router.post('/login', validate(loginSchema), login);

module.exports = router;