import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile as fbUpdateProfile,
} from 'firebase/auth';

import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';

import { auth, db } from '../firebase';


const AuthContext = createContext(null);

const USERS_COL = 'users';

// Keep Firebase auth flow stable across refreshes/logouts.
// If Firestore sync fails for a new user, we still consider them authenticated
// (ProtectedRoute should not block them).
const ensureSafeProfile = (fbUser, userDataFallback = {}) => {
  if (!fbUser) return null;
  const safeName = fbUser.displayName || userDataFallback?.name || '';
  const safeEmail = fbUser.email?.toLowerCase() || userDataFallback?.email?.toLowerCase() || '';

  return {
    uid: fbUser.uid,
    name: safeName,
    email: safeEmail,
    role: userDataFallback?.role || 'User',
    avatar: fbUser.photoURL ?? userDataFallback?.avatar ?? null,
    bio: userDataFallback?.bio ?? '',
    skills: Array.isArray(userDataFallback?.skills) ? userDataFallback.skills : [],
    interests: Array.isArray(userDataFallback?.interests) ? userDataFallback.interests : [],
  };
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // Firestore profile
  // Theme preference for UI components that may read it from localStorage.
  // (Theme toggle is implemented separately in Profile page.)
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const syncUserFromFirestore = async (uid) => {
    const ref = doc(db, USERS_COL, uid);
    // Defensive: if offline/network blocks Firestore, don't break routing.
    // Return null so the UI can still proceed (register/login sets user optimistically).
    try {
      const snap = await getDoc(ref);
      if (!snap.exists()) return null;
      return snap.data();
    } catch (e) {
      console.error('syncUserFromFirestore failed:', e);
      return null;
    }
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      try {
        if (!fbUser) {
          setUser(null);
          setLoading(false);
          return;
        }

        const profile = await syncUserFromFirestore(fbUser.uid);
        // If profile doesn’t exist in Firestore yet, still keep an authenticated user.
        // This prevents redirect guards from failing after register/login.
        setUser(profile || ensureSafeProfile(fbUser));
        setLoading(false);

      } catch (e) {
        console.error('Auth initialization error:', e);
        setUser(null);
        setLoading(false);
      }
    });

    return () => unsub();
  }, []);

  // Save Firebase ID token for backend API calls (km_token)
  const storeToken = async (fbUser) => {
    try {
      const token = await fbUser.getIdToken();
      localStorage.setItem('km_token', token);
    } catch (e) {
      console.error('Failed to get/store Firebase ID token:', e);
    }
  };

  // Login handler (Firebase Auth)
  const login = async (email, password) => {
    setLoading(true);
    setError(null);

    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      await storeToken(cred.user);

      // Firestore profile is optional for auth/navigation
      const profile = await syncUserFromFirestore(cred.user.uid);
      setUser(profile || {
        uid: cred.user.uid,
        name: cred.user.displayName || '',
        email: cred.user.email?.toLowerCase() || '',
        role: 'User',
        avatar: cred.user.photoURL ?? null,
        bio: '',
        skills: [],
        interests: [],
      });

      return profile;
    } catch (err) {
      setError(err.message || 'Login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };


  // Register handler (Firebase Auth + Firestore users/profile)
  const register = async (userData) => {
    setLoading(true);
    setError(null);

    // Hard timeout so the UI cannot hang forever if Firestore stalls.
    const withTimeout = (promise, ms, label) => {
      let t;
      return Promise.race([
        promise,
        new Promise((_, reject) => {
          t = setTimeout(() => {
            reject(new Error(`${label} timed out after ${ms}ms`));
          }, ms);
        }),
      ]).finally(() => {
        if (t) clearTimeout(t);
      });
    };


    try {
      const {
        name,
        email,
        password,
        role = 'User',
        skills = [],
        interests = [],
        bio = '',
        avatar,
      } = userData;

      console.log('[AuthContext.register] createUserWithEmailAndPassword start');
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      console.log('[AuthContext.register] createUserWithEmailAndPassword success', cred.user?.uid);
      await storeToken(cred.user);

      // Set Firebase displayName (optional)
      if (name) {
        await fbUpdateProfile(cred.user, { displayName: name });
      }

      const uid = cred.user.uid;
      const profile = {
        uid,
        name: name || cred.user.displayName || '',
        email: email.toLowerCase(),
        createdAt: serverTimestamp(),
        role,
        // Firestore does not allow undefined values
        avatar: avatar ?? null,
        bio: bio ?? '',
        skills: Array.isArray(skills) ? skills : [],
        interests: Array.isArray(interests) ? interests : [],
      };

      // Store profile in Firestore: users/{uid}
      // NOTE: if Firestore rules block this, the error will be surfaced to UI.
      console.log('[AuthContext.register] setDoc start', { uid });
      // 10s is usually enough; prevents “hang” if Firestore/network freezes.
      await withTimeout(
        setDoc(doc(db, USERS_COL, uid), profile, { merge: true }),
        10000,
        'Firestore setDoc'
      );
      console.log('[AuthContext.register] setDoc success', { uid });

      // Optimistically mark user as authenticated immediately.
      // ProtectedRoute will now pass right after successful register.
      await storeToken(cred.user);
      setUser(profile);

      console.log('[AuthContext.register] setUser done', { uid });
      return profile;
    } catch (err) {
      console.error('[AuthContext.register] error', err);

      // If auth succeeded but Firestore failed/timed out, keep the app moving.
      setError(err.message || 'Registration failed');

      // Best-effort: still update user optimistically so ProtectedRoute can render.
      // This prevents Register.jsx navigation from appearing “stuck”.
      try {
        const fbUser = auth.currentUser;
        if (fbUser) {
          setUser(ensureSafeProfile(fbUser, userData));
        }
      } catch (e) {
        // ignore
      }

      // Do NOT rethrow; allow register() caller to continue.
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Profile update handler (Firestore-only)
  const updateProfile = async (profileData) => {
    setLoading(true);
    setError(null);
    try {
      const fbUser = auth.currentUser;
      if (!fbUser) throw new Error('Not authenticated');

      const ref = doc(db, USERS_COL, fbUser.uid);
      const existing = await syncUserFromFirestore(fbUser.uid);

      const updates = {
        ...(existing || {}),
        ...profileData,
      };

      // Normalize arrays if passed as comma-separated string
      if (typeof updates.skills === 'string') {
        updates.skills = updates.skills.split(',').map((s) => s.trim()).filter(Boolean);
      }
      if (typeof updates.interests === 'string') {
        updates.interests = updates.interests.split(',').map((i) => i.trim()).filter(Boolean);
      }

      // Remove undefined fields (Firestore rejects them)
      Object.keys(updates).forEach((k) => {
        if (updates[k] === undefined) delete updates[k];
      });

      await setDoc(ref, updates, { merge: true });
      const nextProfile = await syncUserFromFirestore(fbUser.uid);
      setUser(nextProfile);
      setLoading(false);
      return nextProfile;
    } catch (err) {
      setError(err.message || 'Failed to update profile');
      setLoading(false);
      throw err;
    }
  };

  // Logout handler
  const logout = async () => {
    setLoading(true);
    setError(null);
    try {
      await signOut(auth);
      setUser(null);
      setLoading(false);
    } catch (err) {
      setError(err.message || 'Logout failed');
      setLoading(false);
      throw err;
    }
  };

  // Google Sign-in (Firebase Auth)
  const signInWithGoogle = async () => {
    setLoading(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);

      await storeToken(cred.user);

      const uid = cred.user.uid;

      const email = (cred.user.email || '').toLowerCase();
      const name = cred.user.displayName || '';
      const avatar = cred.user.photoURL || undefined;

      // Ensure profile exists in Firestore
      const existing = await syncUserFromFirestore(uid);
      if (!existing) {
        await setDoc(doc(db, USERS_COL, uid), {
          uid,
          name,
          email,
          createdAt: serverTimestamp(),
          role: 'User',
          // Firestore does not allow undefined values
          avatar: avatar ?? null,
          bio: 'Signed up via Google',
          skills: [],
          interests: [],
        });
      }

      const profile = await syncUserFromFirestore(uid);
      setUser(profile);
      setLoading(false);
      return profile;
    } catch (err) {
      setError(err.message || 'Google Login failed');
      setLoading(false);
      throw err;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        logout,
        updateProfile,
        signInWithGoogle,
        isAuthenticated: !!user,
        isNGO: user?.role === 'NGO',
        isLeader: user?.role === 'Community Leader',
        isAdmin: user?.role === 'Admin',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

