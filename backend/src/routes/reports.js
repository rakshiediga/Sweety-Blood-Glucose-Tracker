const express = require('express');
const router = express.Router();
const reportsController = require('../controllers/reportsController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/daily', reportsController.daily);
router.get('/month-to-date', reportsController.monthToDate);
router.get('/monthly', reportsController.monthly);

module.exports = router;
