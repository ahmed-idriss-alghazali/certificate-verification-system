const jwt = require('jsonwebtoken');

// Must match routes/auth.js.
const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-insecure-secret-change-me';

/**
 * Middleware: Verify JWT token from Authorization header
 * Attaches req.user = { id, email, role, full_name }
 */
function authenticate(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authorization token required' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }
    return res.status(401).json({ error: 'Invalid token' });
  }
}

/**
 * Middleware: Require super_admin role
 */
function requireSuperAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'super_admin') {
    return res.status(403).json({ error: 'Forbidden: super_admin access required' });
  }
  next();
}

/**
 * Middleware: Require training_officer or super_admin role
 */
function requireStaff(req, res, next) {
  if (!req.user || !['super_admin', 'training_officer'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden: staff access required' });
  }
  next();
}

module.exports = { authenticate, requireSuperAdmin, requireStaff };
