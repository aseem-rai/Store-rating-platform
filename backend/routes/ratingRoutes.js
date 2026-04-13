const express = require('express');
const { body } = require('express-validator');
const ratingController = require('../controllers/ratingController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// Validation middleware
const ratingValidator = [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
];

// Submit or update rating
router.post('/:storeId', authMiddleware, ratingValidator, ratingController.submitRating);

// Delete rating
router.delete('/:ratingId', authMiddleware, ratingController.deleteRating);

module.exports = router;
