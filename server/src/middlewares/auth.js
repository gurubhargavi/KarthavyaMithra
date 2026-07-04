const admin = require('../config/firebaseAdmin');
const dbApi = require('../config/db');


// Authenticate user
const authenticate = async (req, res, next) => {
  try {
    console.log('[auth] middleware hit for', req.method, req.originalUrl);
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authorization token required' });
    }

    const token = authHeader.split(' ')[1];

    // ================= FIREBASE AUTH DEBUG (pre-verifyIdToken) ================
    console.log('================ FIREBASE AUTH DEBUG ================');
    console.log('Authorization header exists:', Boolean(authHeader));
    console.log('Bearer token exists:', Boolean(token));
    console.log('Bearer token first 30 chars:', token ? String(token).slice(0, 30) : null);
    console.log('Bearer token length:', token ? String(token).length : 0);
    console.log('======================================================');

    // Firebase-only auth (expected token is Firebase ID token)
    // Verify token, then load optional user profile.
    try {
      console.log('[auth] verifying Firebase ID token...');
      const decodedToken = await admin.auth().verifyIdToken(token, true);




      console.log('Token verified successfully');
      console.log('UID:', decodedToken && decodedToken.uid ? decodedToken.uid : null);
      console.log('Email (if present):', decodedToken && decodedToken.email ? decodedToken.email : null);
      console.log('aud:', decodedToken && decodedToken.aud ? decodedToken.aud : null);
      console.log('iss:', decodedToken && decodedToken.iss ? decodedToken.iss : null);
      console.log('exp:', decodedToken && decodedToken.exp ? decodedToken.exp : null);
      console.log('auth_time:', decodedToken && decodedToken.auth_time ? decodedToken.auth_time : null);

      const userProfile = await dbApi.getDocument('users', decodedToken.uid);



      // If profile doesn’t exist, still allow access; frontend can rely on UID.
      req.user = userProfile || { uid: decodedToken.uid };
      return next();
    } catch (fbErr) {
      console.log('================ FIREBASE AUTH DEBUG ================');
      console.log('Firebase error code:', fbErr && fbErr.code ? fbErr.code : null);
      console.log('Firebase error message:', fbErr && fbErr.message ? fbErr.message : null);
      console.log('Stack:');
      console.log(fbErr && fbErr.stack ? fbErr.stack : null);
      console.log('=====================================================');

      return res.status(401).json({ error: 'Invalid or expired token' });
    }



    // Note: backend JWT auth removed to enforce Firebase ID-token-only auth.
    // If you need JWT support, re-introduce it with a separate verification path.

  } catch (err) {
    console.error('Auth middleware error (top-level):', err);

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
};


