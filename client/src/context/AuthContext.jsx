import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const AuthContext = createContext(null);

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getApiHeaders = () => {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('km_token');
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
};

const handleApiResponse = async (response) => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const msg = data?.error || data?.message || 'Something went wrong';
    throw new Error(msg);
  }
  return data;
};

const getStoredUserSafely = () => {
  try {
    const raw = localStorage.getItem('km_user');
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const storeUserSafely = (user) => {
  try {
    if (!user) {
      localStorage.removeItem('km_user');
    } else {
      localStorage.setItem('km_user', JSON.stringify(user));
    }
  } catch {
    // ignore
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize from localStorage so users remain logged in after refresh.
  useEffect(() => {
    const existingUser = getStoredUserSafely();
    const token = localStorage.getItem('km_token');
    if (existingUser && token) {
      setUser(existingUser);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await handleApiResponse(response);

      const { token, user: backendUser } = data;
      if (!token) throw new Error('Login failed: token missing');

      localStorage.setItem('km_token', token);
      setUser(backendUser || { uid: backendUser?.uid, email });
      storeUserSafely(backendUser);

      return backendUser;
    } catch (err) {
      setError(err.message || 'Login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    setError(null);

    try {
      // Ensure backend receives arrays for skills/interests.
      // (Register page already sends arrays, but this makes auth robust.)
      const payload = {
        ...userData,
        skills: Array.isArray(userData?.skills) ? userData.skills : [],
        interests: Array.isArray(userData?.interests) ? userData.interests : [],
      };

      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await handleApiResponse(response);
      const { token, user: backendUser } = data;

      if (!token) throw new Error('Registration failed: token missing');

      localStorage.setItem('km_token', token);
      setUser(backendUser);
      storeUserSafely(backendUser);

      return backendUser;
    } catch (err) {
      setError(err.message || 'Registration failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Keep existing Profile page working (it calls updateProfile from context)
  const updateProfile = async (profileData) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PUT',
        headers: getApiHeaders(),
        body: JSON.stringify(profileData),
      });

      const data = await handleApiResponse(response);
      const nextUser = data?.user;

      if (nextUser) {
        setUser(nextUser);
        storeUserSafely(nextUser);
      }

      return nextUser;
    } catch (err) {
      setError(err.message || 'Failed to update profile');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    setError(null);
    try {
      localStorage.removeItem('km_token');
      localStorage.removeItem('km_user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // Keep existing UI expectations (Login page still shows Google button; we keep it disabled)
  const signInWithGoogle = async () => {
    setError('Google OAuth is temporarily disabled. Please use Email/Password login.');
    return null;
  };

  const isAuthenticated = useMemo(() => !!user, [user]);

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
        isAuthenticated,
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


