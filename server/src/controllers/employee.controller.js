const employeeService = require('../services/employee.service');

/**
 * Controller to fetch authenticated employee's profile
 */
const getSelfProfileController = async (req, res, next) => {
  try {
    const profile = await employeeService.getSelfProfile(req.user.id);
    return res.status(200).json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller for employee to update own profile (phone & address only)
 */
const updateSelfProfileController = async (req, res, next) => {
  try {
    const updated = await employeeService.updateSelfProfile(req.user.id, req.body);
    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to fetch all employees (HR-only)
 */
const getAllEmployeesController = async (req, res, next) => {
  try {
    const employees = await employeeService.getAllEmployees();
    return res.status(200).json({
      success: true,
      data: employees
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to fetch employee by ID (HR-only)
 */
const getEmployeeByIdController = async (req, res, next) => {
  try {
    const employee = await employeeService.getEmployeeById(req.params.id);
    return res.status(200).json({
      success: true,
      data: employee
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to update employee profile by HR (HR-only)
 */
const updateEmployeeByHRController = async (req, res, next) => {
  try {
    const updated = await employeeService.updateEmployeeByHR(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: 'Employee profile updated successfully by HR',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to update employee payroll by HR (HR-only)
 */
const updateEmployeePayrollByHRController = async (req, res, next) => {
  try {
    const payroll = await employeeService.updateEmployeePayrollByHR(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: 'Payroll structure updated successfully',
      data: payroll
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to create a new employee by HR (HR-only)
 */
const createEmployeeByHRController = async (req, res, next) => {
  try {
    const result = await employeeService.createEmployeeByHR(req.body, req.ip);
    return res.status(201).json({
      success: true,
      message: 'Employee account created successfully by HR',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSelfProfileController,
  updateSelfProfileController,
  getAllEmployeesController,
  getEmployeeByIdController,
  updateEmployeeByHRController,
  updateEmployeePayrollByHRController,
  createEmployeeByHRController
};
