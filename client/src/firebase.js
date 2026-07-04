// Firebase client initialization.
//
// This file is required by AuthContext and must exist at runtime.
// The app expects:
//   - `auth` (Firebase Auth instance)
//   - `db`   (Firestore instance)
//
// For local/dev builds where Firebase credentials are not configured,
// we still export safe stub instances so the app can compile.

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Vite exposes env vars via import.meta.env
// Expected (optional): VITE_FIREBASE_* keys.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const hasConfig = Object.values(firebaseConfig).some((v) => typeof v === 'string' && v.length > 0);

// Create app only if we have at least some config.
// Otherwise export null-like stubs to keep build/boot from crashing.
let app;
let auth;
let db;

if (hasConfig) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} else {
  // Stub implementations (compile-time safe; runtime calls may fail clearly)
  auth = /** @type {any} */ ({
    onAuthStateChanged: () => () => {},
    currentUser: null,
  });
  db = /** @type {any} */ ({ });
}

export { app, auth, db };

