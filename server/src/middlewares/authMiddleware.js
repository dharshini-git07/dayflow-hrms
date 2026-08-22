const { verifyToken } = require('../utils/jwt');

/**
 * Authentication Middleware
 * Validates JWT Bearer token and attaches user payload { id, role } to req.user
 */
const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' }
      });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' }
      });
    }

    const decoded = verifyToken(token);
    req.user = {
      id: decoded.id,
      role: decoded.role
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: { message: 'Unauthorized' }
    });
  }
};

module.exports = authenticate;
