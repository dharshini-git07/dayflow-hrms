const express = require('express');
const router = express.Router();

const {
  applyLeaveController,
  getMyLeavesController,
  getLeaveByIdController,
  getHRLeaveRequestsController,
  approveLeaveController,
  rejectLeaveController
} = require('../controllers/leave.controller');

const authenticate = require('../middlewares/authMiddleware');
const requireRole = require('../middlewares/rbacMiddleware');

// Employee Leave Routes
router.post('/', authenticate, applyLeaveController);
router.get('/my', authenticate, getMyLeavesController);

// HR Management Leave Routes (Placed before /:id to avoid path parameter matching collision)
router.get('/', authenticate, requireRole('HR'), getHRLeaveRequestsController);

// Specific Leave Details & HR Decision Actions
router.get('/:id', authenticate, getLeaveByIdController);
router.post('/:id/approve', authenticate, requireRole('HR'), approveLeaveController);
router.post('/:id/reject', authenticate, requireRole('HR'), rejectLeaveController);

module.exports = router;
