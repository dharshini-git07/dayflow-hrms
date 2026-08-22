const express = require('express');
const router = express.Router();

const {
  registerController,
  loginController,
  getMeController,
  testHrController
} = require('../controllers/auth.controller');

const authenticate = require('../middlewares/authMiddleware');
const requireRole = require('../middlewares/rbacMiddleware');

// Public Authentication Routes
router.post('/register', registerController);
router.post('/login', loginController);

// Authenticated User Route
router.get('/me', authenticate, getMeController);

// Protected HR RBAC Test Route
router.get('/test-hr', authenticate, requireRole('HR'), testHrController);

module.exports = router;
