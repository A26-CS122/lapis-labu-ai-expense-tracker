const router = require('express').Router();
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const validateQuery = require('../middlewares/validateQuery');
const { uploadFoto, validateImage } = require('../middlewares/upload');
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
    scanExpense,
} = require('../controllers/expense.controller');

router.get('/', authenticate, authorize('Admin', 'Owner'), validateQuery(listExpenseQuerySchema), listExpenses);
router.post('/', authenticate, authorize('Admin'), validate(createExpenseSchema), createExpense);
// /scan didaftarkan sebelum /:id agar tidak tertangkap rute dinamis
router.post('/scan', authenticate, authorize('Admin'), uploadFoto, validateImage, scanExpense);
router.get('/:id', authenticate, authorize('Admin', 'Owner'), getExpense);
router.put('/:id', authenticate, authorize('Admin'), validate(createExpenseSchema), updateExpense);
router.delete('/:id', authenticate, authorize('Admin'), deleteExpense);

module.exports = router;