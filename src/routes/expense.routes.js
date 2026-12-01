const router = require('express').Router();
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const validateQuery = require('../middlewares/validateQuery');
const { uploadFoto, validateImage } = require('../middlewares/upload');
const {
    createExpenseSchema,
    listExpenseQuerySchema,
    klasifikasiSchema,
    insightQuerySchema,
} = require('../validations/expense.validation');
const {
    createExpense,
    getExpense,
    listExpenses,
    updateExpense,
    deleteExpense,
    scanExpense,
    uploadExpense,
    klasifikasiExpense,
    unduhLampiran,
    ringkasanExpense,
    insightExpense,
} = require('../controllers/expense.controller');

router.get('/', authenticate, authorize('Admin', 'Owner'), validateQuery(listExpenseQuerySchema), listExpenses);
router.post('/', authenticate, authorize('Admin'), validate(createExpenseSchema), createExpense);
// Rute statis didaftarkan sebelum /:id agar tidak tertangkap rute dinamis
router.get('/summary', authenticate, authorize('Admin', 'Owner'), ringkasanExpense);
router.get('/insights', authenticate, authorize('Admin', 'Owner'), validateQuery(insightQuerySchema), insightExpense);
router.post('/upload', authenticate, authorize('Admin'), uploadFoto, validateImage, uploadExpense);
router.post('/scan', authenticate, authorize('Admin'), uploadFoto, validateImage, scanExpense);
router.post('/klasifikasi', authenticate, authorize('Admin'), validate(klasifikasiSchema), klasifikasiExpense);
router.get('/:id/lampiran', authenticate, authorize('Admin', 'Owner'), unduhLampiran);
router.get('/:id', authenticate, authorize('Admin', 'Owner'), getExpense);
router.put('/:id', authenticate, authorize('Admin'), validate(createExpenseSchema), updateExpense);
router.delete('/:id', authenticate, authorize('Admin'), deleteExpense);

module.exports = router;