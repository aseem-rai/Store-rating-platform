const express = require('express');
const storeController = require('../controllers/storeController');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// Get all stores
router.get('/', authMiddleware, storeController.getAllStores);

// Get owner's stores (for store owners)
router.get('/owner/my-stores', authMiddleware, storeController.getOwnerStores);

// Get owner's ratings (for store owners)
router.get('/owner/ratings', authMiddleware, storeController.getOwnerRatings);

// Get store by ID
router.get('/:id', authMiddleware, storeController.getStoreById);

// Get user's rating for a store
router.get('/:storeId/my-rating', authMiddleware, storeController.getUserRatingForStore);

module.exports = router;
