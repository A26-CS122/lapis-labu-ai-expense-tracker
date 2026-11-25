const router = require('express').Router();
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const validateQuery = require('../middlewares/validateQuery');
const {
    createExpenseSchema,
    listExpenseQuerySchema,
} = require('../validations/expense.validation');
const {
    createExpense,
    getExpense,
    listExpenses,
    updateExpense,
    deleteExpense,
} = require('../controllers/expense.controller');

router.get('/', authenticate, authorize('Admin', 'Owner'), validateQuery(listExpenseQuerySchema), listExpenses);
router.post('/', authenticate, authorize('Admin'), validate(createExpenseSchema), createExpense);
router.get('/:id', authenticate, authorize('Admin', 'Owner'), getExpense);
router.put('/:id', authenticate, authorize('Admin'), validate(createExpenseSchema), updateExpense);
router.delete('/:id', authenticate, authorize('Admin'), deleteExpense);

module.exports = router;