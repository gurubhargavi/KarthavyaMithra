import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('km_token'));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize and check current user session
  useEffect(() => {
    const initializeAuth = async () => {
      if (token) {
        try {
          const res = await api.auth.getProfile();
          setUser(res.user);
        } catch (err) {
          console.error("Auth initialization error:", err);
          logout();
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, [token]);

  // Login handler
  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.auth.login(email, password);
      localStorage.setItem('km_token', res.token);
      setToken(res.token);
      setUser(res.user);
      setLoading(false);
      return res.user;
    } catch (err) {
      setError(err.message || 'Login failed');
      setLoading(false);
      throw err;
    }
  };

  // Register handler
  const register = async (userData) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.auth.register(userData);
      localStorage.setItem('km_token', res.token);
      setToken(res.token);
      setUser(res.user);
      setLoading(false);
      return res.user;
    } catch (err) {
      setError(err.message || 'Registration failed');
      setLoading(false);
      throw err;
    }
  };

  // Profile update handler
  const updateProfile = async (profileData) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.auth.updateProfile(profileData);
      setUser(res.user);
      setLoading(false);
      return res.user;
    } catch (err) {
      setError(err.message || 'Failed to update profile');
      setLoading(false);
      throw err;
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('km_token');
    setToken(null);
    setUser(null);
    setError(null);
  };

  // Google Sign-in Mock Flow (for immediate recruiter trial without Firebase configuration)
  const signInWithGoogle = async () => {
    setLoading(true);
    setError(null);
    try {
      // Simulate Google Login popup with random details
      const googleMockUsers = [
        { email: 'karan.johny@student.in', name: 'Karan Johny', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150' },
        { email: 'riya.sen@youth.org', name: 'Riya Sen', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150' },
        { email: 'dev.verma@ngo.org', name: 'Dev Verma', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150' }
      ];
      
      const randomUser = googleMockUsers[Math.floor(Math.random() * googleMockUsers.length)];

      const res = await api.auth.register({
        email: randomUser.email,
        name: randomUser.name,
        role: 'User',
        avatar: randomUser.avatar,
        bio: 'Volunteering enthusiast signed up via Google!'
      });

      localStorage.setItem('km_token', res.token);
      setToken(res.token);
      setUser(res.user);
      setLoading(false);
      return res.user;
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
        token,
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
