import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { UserPlus, ArrowRight, BookOpen, Leaf, Stethoscope, Dumbbell, Laptop, UserCheck, Flame } from 'lucide-react';

const CATEGORIES = [
  { id: 'Education', icon: BookOpen },
  { id: 'Environment', icon: Leaf },
  { id: 'Health', icon: Stethoscope },
  { id: 'Sports', icon: Dumbbell },
  { id: 'Technology', icon: Laptop },
  { id: 'Rural Development', icon: UserCheck }
];

export default function Register() {
  const { register, error: authError } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('User'); // User, Community Leader, NGO
  const [skills, setSkills] = useState('');
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const navigate = useNavigate();

  const handleInterestToggle = (id) => {
    if (selectedInterests.includes(id)) {
      setSelectedInterests(prev => prev.filter(x => x !== id));
    } else {
      setSelectedInterests(prev => [...prev, id]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const skillsArray = skills.split(',').map(s => s.trim()).filter(Boolean);

    try {
      await register({
        name,
        email,
        password,
        role,
        skills: skillsArray,
        interests: selectedInterests,
        bio: role === 'NGO' 
          ? `Partner NGO dedicated to community transformation.` 
          : `Dedicated volunteer interested in making a real difference.`
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed. Please check inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-4 py-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-lg bg-brand-white rounded-2xl border border-brand-accent p-8 shadow-premium"
      >
        <div className="text-center mb-6">
          <span className="inline-flex p-3 bg-brand-primary/10 text-brand-primary rounded-xl mb-3">
            <UserPlus size={24} />
          </span>
          <h2 className="text-3xl font-serif font-bold text-brand-dark">Create Account</h2>
          <p className="text-brand-dark/50 text-xs mt-1">Join KartavyaMithra and start contributing today.</p>
        </div>

        {(error || authError) && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-semibold">
            {error || authError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Full Name / Org Name</label>
              <input 
                type="text" 
                required
                placeholder="Aditya Sharma"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-4 py-2 bg-brand-bg border border-brand-accent rounded-xl text-sm focus:outline-none focus:border-brand-primary/60 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Email Address</label>
              <input 
                type="email" 
                required
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-2 bg-brand-bg border border-brand-accent rounded-xl text-sm focus:outline-none focus:border-brand-primary/60 transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Password</label>
              <input 
                type="password" 
                required
                placeholder="Min 6 characters"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-2 bg-brand-bg border border-brand-accent rounded-xl text-sm focus:outline-none focus:border-brand-primary/60 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Account Role</label>
              <select
                value={role}
                onChange={e => setRole(e.target.value)}
                className="w-full px-4 py-2 bg-brand-bg border border-brand-accent rounded-xl text-sm focus:outline-none focus:border-brand-primary/60 transition-colors"
              >
                <option value="User">Volunteer (Student / Youth)</option>
                <option value="Community Leader">Community Leader</option>
                <option value="NGO">Social Impact NGO</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Skills (Comma-separated)</label>
            <input 
              type="text" 
              placeholder="Teaching, Event Management, Web Dev, Graphic Design"
              value={skills}
              onChange={e => setSkills(e.target.value)}
              className="w-full px-4 py-2 bg-brand-bg border border-brand-accent rounded-xl text-sm focus:outline-none focus:border-brand-primary/60 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Interests / Focus Categories</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-1">
              {CATEGORIES.map(cat => {
                const Icon = cat.icon;
                const isSelected = selectedInterests.includes(cat.id);
                return (
                  <button
                    type="button"
                    key={cat.id}
                    onClick={() => handleInterestToggle(cat.id)}
                    className={`flex items-center gap-1.5 p-2 rounded-xl border text-xs font-medium transition-all ${
                      isSelected 
                        ? 'bg-brand-primary/10 border-brand-primary text-brand-primary' 
                        : 'bg-brand-bg border-brand-accent text-brand-dark/85 hover:bg-brand-accent/20'
                    }`}
                  >
                    <Icon size={14} />
                    <span>{cat.id.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-brand-primary text-brand-white font-semibold rounded-xl hover:bg-brand-primary/95 transition-all text-sm flex items-center justify-center gap-2 mt-6"
          >
            {loading ? 'Creating Account...' : 'Register Account'} <ArrowRight size={16} />
          </button>
        </form>

        <p className="text-center text-xs text-brand-dark/50 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-primary font-semibold hover:underline">
            Login Here
          </Link>
        </p>

      </motion.div>
    </div>
  );
}
