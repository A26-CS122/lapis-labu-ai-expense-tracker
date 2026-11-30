const router = require('express').Router();
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const { updateReminderSchema } = require('../validations/notification.validation');
const { getNotifications, markAllRead, updateSettings } = require('../controllers/notification.controller');

// Pengingat pencatatan harian hanya untuk Admin
router.use(authenticate, authorize('Admin'));

router.get('/', getNotifications);
router.patch('/read', markAllRead);
router.patch('/settings', validate(updateReminderSchema), updateSettings);

module.exports = router;
