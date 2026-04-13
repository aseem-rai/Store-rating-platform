const express = require('express');
const { body } = require('express-validator');
const adminController = require('../controllers/adminController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// Apply auth and admin role check to all admin routes
router.use(authMiddleware, roleMiddleware('admin'));

// Validation middleware
const userValidator = [
  body('name').isLength({ min: 20, max: 60 }).withMessage('Name must be between 20-60 characters'),
  body('email').isEmail().withMessage('Invalid email'),
  body('address').isLength({ max: 400 }).withMessage('Address must not exceed 400 characters'),
  body('password')
    .isLength({ min: 8, max: 16 })
    .withMessage('Password must be 8-16 characters')
    .matches(/^(?=.*[A-Z])/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/^(?=.*[!@#$%^&*])/)
    .withMessage('Password must contain at least one special character'),
  body('role').isIn(['user', 'admin', 'store_owner']).withMessage('Invalid role'),
];

const storeValidator = [
  body('name').isLength({ min: 20, max: 60 }).withMessage('Name must be between 20-60 characters'),
  body('email').isEmail().withMessage('Invalid email'),
  body('address').isLength({ max: 400 }).withMessage('Address must not exceed 400 characters'),
];

// Dashboard Stats
router.get('/stats/dashboard', adminController.getDashboardStats);

// User Management
router.post('/users', userValidator, adminController.createUser);
router.get('/users', adminController.getAllUsers);

// Store Management
router.post('/stores', storeValidator, adminController.createStore);
router.get('/stores', adminController.getAllStores);

module.exports = router;
