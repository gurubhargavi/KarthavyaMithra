import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { 
  User, Award, Settings, Check, Mail, BookOpen, 
  Leaf, Stethoscope, Dumbbell, Laptop, UserCheck, Heart 
} from 'lucide-react';

const CATEGORIES = [
  'Education', 'Environment', 'Health', 'Sports', 'Technology', 'Rural Development'
];

const ALL_BADGES = [
  { name: "Community Starter", desc: "Created or joined your first community.", icon: "Users" },
  { name: "Volunteer Hero", desc: "Completed at least 12 volunteering hours.", icon: "Heart" },
  { name: "Impact Leader", desc: "Logged over 50 service hours.", icon: "Award" },
  { name: "Green Champion", desc: "Participated in tree plantation drives.", icon: "Leaf" },
  { name: "Education Mentor", desc: "Taught children for over 10 hours.", icon: "BookOpen" },
  { name: "Consistency Star", desc: "Participated in events regularly.", icon: "Flame" }
];

export default function Profile() {
  const { user, updateProfile } = useAuth();
  
  // States
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
    skills: user?.skills?.join(', ') || '',
    interests: user?.interests || []
  });
  const [successMsg, setSuccessMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const handleInterestToggle = (id) => {
    if (formData.interests.includes(id)) {
      setFormData(prev => ({ ...prev, interests: prev.interests.filter(x => x !== id) }));
    } else {
      setFormData(prev => ({ ...prev, interests: [...prev.interests, id] }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    const skillsArray = formData.skills.split(',').map(s => s.trim()).filter(Boolean);

    try {
      await updateProfile({
        name: formData.name,
        bio: formData.bio,
        avatar: formData.avatar,
        skills: skillsArray,
        interests: formData.interests
      });
      setSuccessMsg("Profile details updated successfully!");
      setEditMode(false);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err.message || "Failed to update profile details");
    }
  };

  const getRankStyle = (rank) => {
    switch (rank) {
      case 'Platinum': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'Gold': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Silver': return 'bg-slate-100 text-slate-700 border-slate-200';
      default: return 'bg-orange-100 text-orange-800 border-orange-200';
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* SUCCESS HEADER */}
      {successMsg && (
        <div className="p-3 bg-green-50 text-green-700 border border-green-200 text-xs rounded-xl font-bold">
          {successMsg}
        </div>
      )}

      {/* CORE PROFILE HERO */}
      <div className="bg-brand-white rounded-2xl border border-brand-accent/50 p-6 sm:p-8 shadow-premium flex flex-col sm:flex-row items-center sm:items-start gap-6 relative">
        <button
          onClick={() => setEditMode(!editMode)}
          className="absolute top-6 right-6 p-2 text-brand-dark/50 hover:text-brand-primary rounded-full hover:bg-brand-accent/30 transition-colors"
          title="Edit Profile"
        >
          <Settings size={20} />
        </button>

        <img 
          src={user?.avatar || `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${user?.name}`} 
          alt={user?.name} 
          className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-brand-accent/40 object-cover shadow-sm"
        />

        <div className="space-y-3 text-center sm:text-left flex-grow">
          <div className="flex flex-wrap justify-center sm:justify-start items-center gap-2.5">
            <h1 className="text-3xl font-serif font-bold text-brand-dark">{user?.name}</h1>
            <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${getRankStyle(user?.rank)}`}>
              {user?.rank} Tier
            </span>
            <span className="bg-brand-bg text-brand-secondary border border-brand-accent/70 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
              {user?.role}
            </span>
          </div>

          <p className="text-brand-dark/70 text-sm leading-relaxed max-w-xl">{user?.bio}</p>

          <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs text-brand-dark/45">
            <Mail size={14} />
            <span>{user?.email}</span>
          </div>
        </div>
      </div>

      {/* EDIT FORM MODE */}
      {editMode ? (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-brand-white rounded-2xl border border-brand-accent p-6 sm:p-8 shadow-sm space-y-4"
        >
          <div className="flex justify-between items-center border-b border-brand-accent pb-2">
            <h3 className="font-serif text-lg font-bold text-brand-dark">Customize Profile Details</h3>
            <button onClick={() => setEditMode(false)} className="text-brand-dark/50 hover:text-brand-dark font-bold text-xs">Cancel</button>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-50 text-red-600 text-xs rounded-xl font-bold border border-red-200">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Display Name</label>
                <input 
                  type="text" required
                  value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-brand-accent bg-brand-bg rounded-xl focus:outline-none focus:border-brand-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Profile Photo URL</label>
                <input 
                  type="text"
                  value={formData.avatar} onChange={e => setFormData({ ...formData, avatar: e.target.value })}
                  className="w-full px-3 py-2 border border-brand-accent bg-brand-bg rounded-xl focus:outline-none focus:border-brand-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Personal Bio</label>
              <textarea 
                rows="3"
                value={formData.bio} onChange={e => setFormData({ ...formData, bio: e.target.value })}
                className="w-full px-3 py-2 border border-brand-accent bg-brand-bg rounded-xl focus:outline-none focus:border-brand-primary"
              ></textarea>
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Skills (Comma-separated)</label>
              <input 
                type="text"
                value={formData.skills} onChange={e => setFormData({ ...formData, skills: e.target.value })}
                className="w-full px-3 py-2 border border-brand-accent bg-brand-bg rounded-xl focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Interests</label>
              <div className="flex flex-wrap gap-2 mt-1">
                {CATEGORIES.map(cat => {
                  const isSelected = formData.interests.includes(cat);
                  return (
                    <button
                      type="button" key={cat}
                      onClick={() => handleInterestToggle(cat)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                        isSelected 
                          ? 'bg-brand-primary/10 border-brand-primary text-brand-primary' 
                          : 'bg-brand-bg border-brand-accent text-brand-dark hover:bg-brand-accent/20'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-brand-primary text-brand-white font-semibold rounded-xl text-sm hover:bg-brand-primary/95 transition-all mt-4"
            >
              Save Profile Settings
            </button>
          </form>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* LEFT COLUMN: SKILLS & INTERESTS */}
          <div className="md:col-span-1 space-y-6">
            
            {/* Skills */}
            <div className="bg-brand-white border border-brand-accent/60 rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="font-serif text-lg font-bold text-brand-dark border-b border-brand-accent/50 pb-2 flex items-center gap-1.5">
                🏷️ My Skills
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {user?.skills?.length === 0 ? (
                  <span className="text-xs text-brand-dark/40 italic">No skills listed. Click edit to add!</span>
                ) : (
                  user?.skills?.map((skill, idx) => (
                    <span key={idx} className="bg-brand-bg border border-brand-accent px-2.5 py-0.5 rounded-full text-[10px] font-semibold text-brand-dark/85">{skill}</span>
                  ))
                )}
              </div>
            </div>

            {/* Interests */}
            <div className="bg-brand-white border border-brand-accent/60 rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="font-serif text-lg font-bold text-brand-dark border-b border-brand-accent/50 pb-2 flex items-center gap-1.5">
                💡 Focus Interests
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {user?.interests?.length === 0 ? (
                  <span className="text-xs text-brand-dark/40 italic">No interests listed.</span>
                ) : (
                  user?.interests?.map((interest, idx) => (
                    <span key={idx} className="bg-brand-primary/10 border border-brand-primary/20 text-brand-primary px-2.5 py-0.5 rounded-full text-[10px] font-semibold">{interest}</span>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: REWARD BADGES */}
          <div className="md:col-span-2 bg-brand-white border border-brand-accent/60 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
            <h3 className="font-serif text-xl font-bold text-brand-dark border-b border-brand-accent/50 pb-3 flex items-center gap-2">
              🏆 Impact Achievements & Badges
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              {ALL_BADGES.map(badge => {
                const isEarned = user?.badges?.includes(badge.name);
                return (
                  <div 
                    key={badge.name} 
                    className={`p-4 rounded-xl border flex gap-3 items-start transition-all ${
                      isEarned 
                        ? 'bg-brand-bg border-brand-primary/30' 
                        : 'bg-brand-white border-brand-accent/40 opacity-40 grayscale'
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${isEarned ? 'bg-brand-primary/10 text-brand-primary' : 'bg-brand-bg text-brand-dark/50'} flex-shrink-0`}>
                      <Award size={18} />
                    </div>
                    <div>
                      <h4 className="font-serif font-bold text-xs text-brand-dark">{badge.name}</h4>
                      <p className="text-[10px] text-brand-dark/50 mt-1 leading-relaxed">{badge.desc}</p>
                      {isEarned && (
                        <span className="inline-flex items-center gap-0.5 text-[9px] text-green-600 font-bold mt-1.5">
                          <Check size={8} /> Earned
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
