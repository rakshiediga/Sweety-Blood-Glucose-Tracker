const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const readingsController = require('../controllers/readingsController');
const authMiddleware = require('../middleware/auth');

const TIME_SLOTS = ['morning_fasting', 'after_breakfast', 'after_lunch', 'after_dinner'];

const readingValidation = [
  body('date')
    .notEmpty().withMessage('Date is required.')
    .matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Date must be in YYYY-MM-DD format.'),
  body('time_slot')
    .notEmpty().withMessage('Time slot is required.')
    .isIn(TIME_SLOTS).withMessage('Invalid time slot.'),
  body('glucose_value')
    .notEmpty().withMessage('Please enter a glucose value.')
    .isInt({ min: 40, max: 600 }).withMessage('Value must be between 40 and 600 mg/dl.'),
];

router.use(authMiddleware);

router.get('/', readingsController.getAll);
router.post('/', readingValidation, readingsController.create);
router.put('/:id', readingValidation, readingsController.update);
router.delete('/:id', readingsController.remove);

module.exports = router;
