const leaveService = require('../services/leave.service');

/**
 * Controller to apply for a leave request
 */
const applyLeaveController = async (req, res, next) => {
  try {
    const result = await leaveService.applyLeave(req.user.id, req.body, req.ip);
    return res.status(201).json({
      success: true,
      message: 'Leave request submitted successfully',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to fetch authenticated employee's leave requests
 */
const getMyLeavesController = async (req, res, next) => {
  try {
    const result = await leaveService.getMyLeaves(req.user.id, req.query);
    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to fetch single leave request by ID
 */
const getLeaveByIdController = async (req, res, next) => {
  try {
    const result = await leaveService.getLeaveById(req.user, req.params.id);
    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller for HR leave requests overview
 */
const getHRLeaveRequestsController = async (req, res, next) => {
  try {
    const result = await leaveService.getHRLeaveRequests(req.query);
    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller for HR leave approval
 */
const approveLeaveController = async (req, res, next) => {
  try {
    const result = await leaveService.approveLeave(req.user.id, req.params.id, req.ip);
    return res.status(200).json({
      success: true,
      message: 'Leave request approved successfully',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller for HR leave rejection
 */
const rejectLeaveController = async (req, res, next) => {
  try {
    const { rejectionReason } = req.body || {};
    const result = await leaveService.rejectLeave(req.user.id, req.params.id, rejectionReason, req.ip);
    return res.status(200).json({
      success: true,
      message: 'Leave request rejected successfully',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyLeaveController,
  getMyLeavesController,
  getLeaveByIdController,
  getHRLeaveRequestsController,
  approveLeaveController,
  rejectLeaveController
};
