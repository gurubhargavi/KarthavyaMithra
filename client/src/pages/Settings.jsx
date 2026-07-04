import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Bell, Shield, CreditCard, User, Mail } from 'lucide-react';

export default function Settings() {

  const { user, updateProfile } = useAuth();

  // Keep this lightweight to avoid UI redesign.
  // Mirrors the same brand/orange-ish surface styles used across Profile.
  const [formData, setFormData] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    skills: Array.isArray(user?.skills) ? user.skills.join(', ') : '',
    interests: Array.isArray(user?.interests) ? user.interests : [],
  });

  useEffect(() => {
    setFormData({
      name: user?.name || '',
      bio: user?.bio || '',
      skills: Array.isArray(user?.skills) ? user.skills.join(', ') : '',
      interests: Array.isArray(user?.interests) ? user.interests : [],
    });
  }, [user]);

  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(null);
  const [errMsg, setErrMsg] = useState(null);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setErrMsg(null);

    try {
      const skillsArray = formData.skills.split(',').map((s) => s.trim()).filter(Boolean);
      await updateProfile({
        name: formData.name,
        bio: formData.bio,
        skills: skillsArray,
        interests: formData.interests,
      });
      setSavedMsg('Settings saved successfully');
      setTimeout(() => setSavedMsg(null), 2500);
    } catch (e2) {
      setErrMsg(e2.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {savedMsg && (
        <div className="p-3 bg-green-50 text-green-700 border border-green-200 text-xs rounded-xl font-bold">
          {savedMsg}
        </div>
      )}
      {errMsg && (
        <div className="p-3 bg-red-50 text-red-600 border border-red-200 text-xs rounded-xl font-bold">
          {errMsg}
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-brand-white rounded-2xl border border-brand-accent/60 p-6 sm:p-8 shadow-sm"
      >
        <div className="flex items-center gap-3 mb-6">
          <Settings size={20} className="text-brand-primary" />
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-brand-dark">Settings</h2>
        </div>

        <form onSubmit={handleSave} className="space-y-5 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Display Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                className="w-full px-3 py-2 border border-brand-accent bg-brand-bg rounded-xl focus:outline-none focus:border-brand-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Email</label>
              <div className="w-full px-3 py-2 border border-brand-accent bg-brand-bg rounded-xl text-brand-dark/60 flex items-center gap-2">
                <Mail size={14} />
                <span>{user?.email || '-'}</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Bio</label>
            <textarea
              rows={3}
              value={formData.bio}
              onChange={(e) => setFormData((p) => ({ ...p, bio: e.target.value }))}
              className="w-full px-3 py-2 border border-brand-accent bg-brand-bg rounded-xl focus:outline-none focus:border-brand-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Skills (Comma-separated)</label>
              <input
                type="text"
                value={formData.skills}
                onChange={(e) => setFormData((p) => ({ ...p, skills: e.target.value }))}
                className="w-full px-3 py-2 border border-brand-accent bg-brand-bg rounded-xl focus:outline-none focus:border-brand-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Security</label>
              <div className="bg-brand-bg border border-brand-accent/50 rounded-xl p-3 text-brand-dark/60 text-xs">
                <div className="flex items-center gap-2"><Shield size={14} /> Password changes are handled by Firebase.</div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-xs text-brand-dark/60">
              <Bell size={14} />
              Notification preferences coming soon.
            </div>

            <button
              type="submit"
              disabled={saving}
              className="py-2.5 bg-brand-primary text-brand-white font-semibold rounded-xl text-sm hover:bg-brand-primary/95 transition-all px-6 disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}


