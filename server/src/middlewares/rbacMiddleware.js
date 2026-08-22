/**
 * Role-Based Access Control (RBAC) Middleware
 * @param {...string} allowedRoles - List of roles permitted to access the route (e.g. 'HR', 'EMPLOYEE')
 */
const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' }
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: { message: 'Forbidden: Insufficient permissions' }
      });
    }

    next();
  };
};

module.exports = requireRole;
