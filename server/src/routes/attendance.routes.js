const express = require('express');
const router = express.Router();

const {
  checkInController,
  checkOutController,
  getTodayAttendanceController,
  getMyAttendanceHistoryController,
  getHRAttendanceRecordsController
} = require('../controllers/attendance.controller');

const authenticate = require('../middlewares/authMiddleware');
const requireRole = require('../middlewares/rbacMiddleware');

// Authenticated Employee Attendance Actions
router.post('/check-in', authenticate, checkInController);
router.post('/check-out', authenticate, checkOutController);
router.get('/today', authenticate, getTodayAttendanceController);
router.get('/my-history', authenticate, getMyAttendanceHistoryController);

// HR-Only Attendance Overview Route
router.get('/', authenticate, requireRole('HR'), getHRAttendanceRecordsController);

module.exports = router;
