/**
 * Role-Based Access Control (RBAC) Middleware
 * Protects routes by checking user role
 */

const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    // Handle missing user
    if (!req.user) {
      return res.status(401).json({ error: "Access denied" });
    }

    // Check if user role is in allowedRoles
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: "Access denied" });
    }

    // User has required role
    next();
  };
};

module.exports = { requireRole };
