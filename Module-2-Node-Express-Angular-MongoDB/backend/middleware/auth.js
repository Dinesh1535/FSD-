const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'techfest_2026_super_secret_key';

/**
 * Middleware to verify JWT Bearer token on protected routes
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Access denied. No JWT token provided.'
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({
      success: false,
      error: 'Invalid or expired JWT token. Please log in again.'
    });
  }
}

module.exports = { authenticateToken, JWT_SECRET };
