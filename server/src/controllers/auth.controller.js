const authService = require('../services/auth.service');

/**
 * HTTP Controller for User Registration
 */
const registerController = async (req, res, next) => {
  try {
    const result = await authService.register(req.body, req.ip);
    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * HTTP Controller for User Login
 */
const loginController = async (req, res, next) => {
  try {
    const result = await authService.login(req.body, req.ip);
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * HTTP Controller for Current User Profile
 */
const getMeController = async (req, res, next) => {
  try {
    const user = await authService.getCurrentUser(req.user.id);
    return res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Temporary HTTP Controller for HR RBAC Verification
 */
const testHrController = (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Welcome HR User! Authorized HR endpoint accessible.'
  });
};

module.exports = {
  registerController,
  loginController,
  getMeController,
  testHrController
};
