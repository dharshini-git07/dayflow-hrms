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
  getAllEmployeesController,
  getEmployeeByIdController,
  createEmployeeByHRController
};
