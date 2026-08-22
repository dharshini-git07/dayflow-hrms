const express = require('express');
const router = express.Router();

const {
  getSelfProfileController,
  updateSelfProfileController,
  getAllEmployeesController,
  getEmployeeByIdController,
  updateEmployeeByHRController,
  updateEmployeePayrollByHRController,
  createEmployeeByHRController
} = require('../controllers/employee.controller');

const authenticate = require('../middlewares/authMiddleware');
const requireRole = require('../middlewares/rbacMiddleware');

// Authenticated Employee Self-Service Routes
router.get('/me', authenticate, getSelfProfileController);
router.put('/me', authenticate, updateSelfProfileController);

// HR-Only Employee Management Routes
router.get('/', authenticate, requireRole('HR'), getAllEmployeesController);
router.post('/', authenticate, requireRole('HR'), createEmployeeByHRController);
router.get('/:id', authenticate, requireRole('HR'), getEmployeeByIdController);
router.put('/:id', authenticate, requireRole('HR'), updateEmployeeByHRController);
router.put('/:id/payroll', authenticate, requireRole('HR'), updateEmployeePayrollByHRController);

module.exports = router;
