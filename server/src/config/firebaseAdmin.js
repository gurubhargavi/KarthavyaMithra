const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

function initFirebaseAdmin() {
  // Initialize exactly once
  if (admin.apps && admin.apps.length > 0) {
    return admin;
  }

  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const databaseURL = process.env.FIREBASE_DATABASE_URL;

  // Prefer explicit service account settings.
  let credential;
  if (serviceAccountJson) {
    // FIREBASE_SERVICE_ACCOUNT_JSON must be a raw JSON string.
    const parsed = JSON.parse(serviceAccountJson);
    credential = admin.credential.cert(parsed);
  } else if (serviceAccountPath) {
    // Allow relative paths like ./firebase-service-account.json (relative to server/ directory)
    const resolvedPath = path.isAbsolute(serviceAccountPath)
      ? serviceAccountPath
      : path.join(process.cwd(), serviceAccountPath);

    try {
      const raw = fs.readFileSync(resolvedPath, 'utf8');
      const parsed = JSON.parse(raw);
      credential = admin.credential.cert(parsed);
    } catch (err) {
      // Do not crash the server if the credentials file is missing.
      // Keep Local Mock DB running; protected Firebase endpoints will fail until configured.
      console.warn(
        `[firebaseAdmin] Service account file not found or unreadable at: ${resolvedPath}`
      );
      console.warn('[firebaseAdmin] Protected Firebase endpoints will not work without valid service account credentials.');
      return admin;
    }
  } else {
    // If no explicit config is provided, do NOT crash.
    // This keeps backend running in Local Mock mode.
    console.warn('[firebaseAdmin] No FIREBASE_SERVICE_ACCOUNT_JSON/PATH configured. Using application default credentials may fail.');
    credential = admin.credential.applicationDefault();
  }

  try {
    admin.initializeApp({
      credential,
      ...(projectId ? { projectId } : {}),
      ...(databaseURL ? { databaseURL } : {})
    });
  } catch (err) {
    // Prevent startup crash. Local Mock DB remains available.
    console.warn('[firebaseAdmin] Failed to initialize Firebase Admin SDK. Protected Firebase endpoints will not work until configured.', err && err.message ? err.message : err);
    return admin;
  }

  return admin;
}

module.exports = initFirebaseAdmin();


