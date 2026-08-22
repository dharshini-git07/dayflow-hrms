const attendanceService = require('../services/attendance.service');

/**
 * Controller for Attendance Check-In
 */
const checkInController = async (req, res, next) => {
  try {
    const attendance = await attendanceService.checkIn(req.user.id);
    return res.status(201).json({
      success: true,
      message: 'Check-in successful',
      data: attendance
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller for Attendance Check-Out
 */
const checkOutController = async (req, res, next) => {
  try {
    const attendance = await attendanceService.checkOut(req.user.id);
    return res.status(200).json({
      success: true,
      message: 'Check-out successful',
      data: attendance
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller for getting today's attendance record
 */
const getTodayAttendanceController = async (req, res, next) => {
  try {
    const result = await attendanceService.getTodayAttendance(req.user.id);
    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller for getting authenticated employee's attendance history
 */
const getMyAttendanceHistoryController = async (req, res, next) => {
  try {
    const result = await attendanceService.getMyAttendanceHistory(req.user.id, req.query);
    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller for HR attendance view with optional filters
 */
const getHRAttendanceRecordsController = async (req, res, next) => {
  try {
    const result = await attendanceService.getHRAttendanceRecords(req.query);
    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  checkInController,
  checkOutController,
  getTodayAttendanceController,
  getMyAttendanceHistoryController,
  getHRAttendanceRecordsController
};
