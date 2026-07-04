import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { LogIn, ArrowRight, ShieldCheck } from 'lucide-react';

export default function Login() {
  const { login, signInWithGoogle, error: authError, user, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localLoading, setLocalLoading] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  // Protected route: if already authenticated, redirect
  useEffect(() => {
    if (!loading && user) {
      navigate('/');
    }
  }, [loading, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLocalLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Failed to login. Please verify credentials.');
    } finally {
      setLocalLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setLocalLoading(true);
    try {
      await signInWithGoogle();
      navigate('/');
    } catch (err) {
      setError('Google login failed.');
    } finally {
      setLocalLoading(false);
    }
  };


  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-brand-white rounded-2xl border border-brand-accent p-8 shadow-premium"
      >
        <div className="text-center mb-6">
          <span className="inline-flex p-3 bg-brand-primary/10 text-brand-primary rounded-xl mb-3">
            <LogIn size={24} />
          </span>
          <h2 className="text-3xl font-serif font-bold text-brand-dark">Welcome Back</h2>
          <p className="text-brand-dark/50 text-xs mt-1">Transforming free time into social contribution.</p>
        </div>

        {(error || authError) && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-semibold">
            {error || authError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Email Address</label>
            <input 
              type="email" 
              required
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 bg-brand-bg border border-brand-accent rounded-xl text-sm focus:outline-none focus:border-brand-primary/60 transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Password</label>
            <input 
              type="password" 
              required
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-brand-bg border border-brand-accent rounded-xl text-sm focus:outline-none focus:border-brand-primary/60 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={localLoading}
            className="w-full py-3 bg-brand-primary text-brand-white font-semibold rounded-xl hover:bg-brand-primary/95 transition-all text-sm flex items-center justify-center gap-2"
          >
            {localLoading ? 'Signing in...' : 'Sign In'} <ArrowRight size={16} />
          </button>

        </form>

        <div className="relative my-6 text-center">
          <hr className="border-brand-accent" />
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-brand-white px-3 text-xs text-brand-dark/45">Or continue with</span>
        </div>

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full py-2.5 border border-brand-accent hover:bg-brand-bg font-semibold rounded-xl text-sm text-brand-dark flex items-center justify-center gap-2 transition-colors"
        >
          <img src="https://docs.kodular.io/assets/images/google-g.png" alt="Google Logo" className="w-4 h-4 object-contain" />
          Google OAuth Login
        </button>

        <p className="text-center text-xs text-brand-dark/50 mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-brand-primary font-semibold hover:underline">
            Register Here
          </Link>
        </p>

        <div className="flex items-center gap-1.5 justify-center mt-6 text-[10px] text-brand-dark/40 bg-brand-bg/50 py-2 rounded-lg border border-brand-accent/30">
          <ShieldCheck size={12} className="text-brand-secondary" />
          <span>Dual Authentication: Mock credentials & Firebase OAuth</span>
        </div>

      </motion.div>
    </div>
  );
}
