const jwt = require('jsonwebtoken');
const admin = require('firebase-admin');
const dbApi = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'kartavyamithra_super_secret_key_12345';

// Authenticate user
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authorization token required' });
    }

    const token = authHeader.split(' ')[1];

    if (dbApi.isFirebase()) {
      // Firebase verification
      try {
        const decodedToken = await admin.auth().verifyIdToken(token);
        const userProfile = await dbApi.getDocument('users', decodedToken.uid);
        
        if (!userProfile) {
          return res.status(404).json({ error: 'User profile not found' });
        }

        req.user = userProfile;
        return next();
      } catch (fbErr) {
        return res.status(401).json({ error: 'Invalid Firebase Auth token', details: fbErr.message });
      }
    } else {
      // Mock JWT verification
      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const userProfile = await dbApi.getDocument('users', decoded.uid);
        
        if (!userProfile) {
          return res.status(404).json({ error: 'User profile not found' });
        }

        req.user = userProfile;
        return next();
      } catch (jwtErr) {
        return res.status(401).json({ error: 'Invalid or expired JWT token' });
      }
    }
  } catch (err) {
    console.error('Auth middleware error:', err);
    return res.status(500).json({ error: 'Authentication failed' });
  }
};

// Authorize roles
const authorize = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const hasRole = allowedRoles.includes(req.user.role);
    if (!hasRole) {
      return res.status(403).json({ error: `Forbidden: Requires one of these roles: ${allowedRoles.join(', ')}` });
    }
    
    next();
  };
};

module.exports = {
  authenticate,
  authorize,
  JWT_SECRET
};
