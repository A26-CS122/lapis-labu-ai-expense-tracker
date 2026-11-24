const router = require('express').Router();
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const { createExpenseSchema } = require('../validations/expense.validation');
const { createExpense, getExpense } = require('../controllers/expense.controller');

router.post('/', authenticate, authorize('Admin'), validate(createExpenseSchema), createExpense);
router.get('/:id', authenticate, authorize('Admin', 'Owner'), getExpense);

module.exports = router;