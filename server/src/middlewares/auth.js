const jwt = require('jsonwebtoken');
const dbApi = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'kartavyamithra-dev-secret-change-in-production';

/**
 * authenticate — verifies a JWT issued by authController.
 * Populates req.user with the full user profile from the DB.
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authorization token required' });
    }

    const token = authHeader.split(' ')[1];

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (jwtErr) {
      if (jwtErr.name === 'TokenExpiredError') {
        return res.status(401).json({ error: 'Token has expired' });
      }
      return res.status(401).json({ error: 'Invalid token' });
    }

    console.log("Decoded UID:", decoded.uid);

console.log("Decoded UID:", decoded.uid);

const user = await dbApi.getDocument("users", decoded.uid);

console.log("User Lookup Result:", user);

console.log("User Found:", user);

if (!user) {
  return res.status(401).json({ error: "User not found" });
}

    req.user = user;
    return next();
  } catch (err) {
    console.error('Auth middleware error:', err.message);
    return res.status(500).json({ error: 'Authentication failed' });
  }
};

/**
 * authorize — role-based access control, must run after authenticate.
 */
const authorize = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: `Forbidden: requires role ${allowedRoles.join(' or ')}` });
    }
    next();
  };
};

module.exports = { authenticate, authorize, JWT_SECRET };
