const express = require('express');
const router = express.Router();

const {
  getSelfProfileController,
  getAllEmployeesController,
  getEmployeeByIdController
} = require('../controllers/employee.controller');

const authenticate = require('../middlewares/authMiddleware');
const requireRole = require('../middlewares/rbacMiddleware');

// Authenticated Employee Route
router.get('/me', authenticate, getSelfProfileController);

// HR-Only Employee Management Routes
router.get('/', authenticate, requireRole('HR'), getAllEmployeesController);
router.get('/:id', authenticate, requireRole('HR'), getEmployeeByIdController);

module.exports = router;
