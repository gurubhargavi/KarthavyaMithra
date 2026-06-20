import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, Calendar, MapPin, Search, Filter, Plus, 
  Users, Check, X, ArrowRight, ShieldCheck 
} from 'lucide-react';

const CATEGORIES = [
  'Tree Plantation', 'Blood Donation', 'Community Clean-up', 
  'Teaching Children', 'Awareness Campaigns', 'Skill Workshops', 
  'Study Groups', 'Fitness Groups', 'NGO Programs'
];

export default function Activities() {
  const { user, isAuthenticated, isNGO, isLeader } = useAuth();
  
  // Data States
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filter States
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  
  // Modals & Details states
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // Create Form State
  const [newActivity, setNewActivity] = useState({
    title: '', description: '', date: '', location: '', category: 'Tree Plantation',
    maxParticipants: 20, treesPlanted: 0, teachingHours: 0
  });
  const [formError, setFormError] = useState(null);
  const [formSuccess, setFormSuccess] = useState(null);

  const fetchActivities = async () => {
    setLoading(true);
    try {
      const data = await api.activities.list({
        ...(category && { category }),
        ...(status && { status }),
        ...(search && { search })
      });
      setActivities(data);
    } catch (err) {
      console.error("Failed to load activities:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, [category, status, search]);

  const handleJoin = async (id) => {
    if (!isAuthenticated) {
      alert("Please login first to join volunteering events!");
      return;
    }
    try {
      await api.activities.join(id);
      fetchActivities();
      if (selectedActivity && selectedActivity.id === id) {
        const fresh = await api.activities.get(id);
        setSelectedActivity(fresh);
      }
    } catch (err) {
      alert(err.message || "Failed to join activity");
    }
  };

  const handleComplete = async (id) => {
    try {
      await api.activities.complete(id);
      fetchActivities();
      setSelectedActivity(null);
      alert("Activity completed and user volunteer records updated successfully!");
    } catch (err) {
      alert(err.message || "Failed to complete activity");
    }
  };

  const handleCreateActivity = async (e) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!newActivity.title || !newActivity.description || !newActivity.date || !newActivity.location) {
      setFormError("Please fill out all fields.");
      return;
    }

    try {
      await api.activities.create(newActivity);
      setFormSuccess("Activity created successfully!");
      setNewActivity({
        title: '', description: '', date: '', location: '', category: 'Tree Plantation',
        maxParticipants: 20, treesPlanted: 0, teachingHours: 0
      });
      fetchActivities();
      setTimeout(() => {
        setShowCreateModal(false);
        setFormSuccess(null);
      }, 1500);
    } catch (err) {
      setFormError(err.message || "Failed to create activity");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-brand-white p-6 rounded-2xl border border-brand-accent/50">
        <div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-brand-dark">Volunteering Activities</h1>
          <p className="text-brand-dark/50 text-sm mt-1">Discover upcoming events, plant trees, donate blood, teach students, and build skills.</p>
        </div>
        
        {isAuthenticated && (isNGO || isLeader) && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2.5 bg-brand-primary text-brand-white font-semibold rounded-xl text-sm hover:bg-brand-primary/95 flex items-center gap-2 shadow-sm transition-all"
          >
            <Plus size={16} /> Host Activity
          </button>
        )}
      </div>

      {/* FILTER & SEARCH PANEL */}
      <div className="flex flex-col md:flex-row gap-4 items-center bg-brand-white p-4 rounded-xl border border-brand-accent/40 shadow-sm">
        
        {/* Search Input */}
        <div className="relative w-full md:flex-grow">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-dark/40" />
          <input 
            type="text" 
            placeholder="Search activities by title, organizer, or location..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-brand-bg border border-brand-accent rounded-xl text-sm focus:outline-none focus:border-brand-primary/60"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap md:flex-nowrap gap-2 w-full md:w-auto">
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            className="w-full md:w-44 px-3 py-2 bg-brand-bg border border-brand-accent rounded-xl text-sm focus:outline-none focus:border-brand-primary/60 font-medium"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <select
            value={status}
            onChange={e => setStatus(e.target.value)}
            className="w-full md:w-36 px-3 py-2 bg-brand-bg border border-brand-accent rounded-xl text-sm focus:outline-none focus:border-brand-primary/60 font-medium"
          >
            <option value="">All Statuses</option>
            <option value="upcoming">Upcoming</option>
            <option value="completed">Completed</option>
          </select>
        </div>

      </div>

      {/* ACTIVITIES LIST/GRID */}
      {loading ? (
        <div className="text-center py-20 text-brand-dark/50">Loading activities...</div>
      ) : activities.length === 0 ? (
        <div className="text-center py-20 bg-brand-white border border-brand-accent/50 rounded-2xl text-brand-dark/50 text-sm">
          No activities found matching your filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activities.map(act => {
            const isJoined = act.participants.includes(user?.uid);
            return (
              <motion.div 
                layoutId={`act-card-${act.id}`}
                key={act.id} 
                className="premium-card p-6 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] bg-brand-primary/10 text-brand-primary font-bold px-2 py-0.5 rounded-full uppercase">{act.category}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      act.status === 'completed' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-amber-100 text-amber-700'
                    }`}>
                      {act.status}
                    </span>
                  </div>

                  <h3 
                    onClick={async () => {
                      const details = await api.activities.get(act.id);
                      setSelectedActivity(details);
                    }}
                    className="font-serif text-xl font-bold text-brand-dark cursor-pointer hover:text-brand-primary transition-colors line-clamp-1"
                  >
                    {act.title}
                  </h3>

                  <p className="text-xs text-brand-dark/60 line-clamp-3 leading-relaxed">{act.description}</p>
                  
                  <div className="pt-2 flex flex-col gap-1.5 text-xs text-brand-dark/45 border-t border-brand-accent/20">
                    <span className="flex items-center gap-1.5"><Calendar size={13} /> {act.date}</span>
                    <span className="flex items-center gap-1.5"><MapPin size={13} /> {act.location}</span>
                    <span className="flex items-center gap-1.5"><Users size={13} /> {act.participants.length} / {act.maxParticipants} Volunteers</span>
                  </div>
                </div>

                <div className="flex gap-2 mt-6">
                  <button
                    onClick={async () => {
                      const details = await api.activities.get(act.id);
                      setSelectedActivity(details);
                    }}
                    className="flex-grow py-2 border border-brand-accent/80 hover:bg-brand-bg text-brand-dark text-xs font-semibold rounded-xl transition-all"
                  >
                    View Details
                  </button>
                  {isAuthenticated && act.status !== 'completed' && (
                    <button
                      disabled={isJoined}
                      onClick={() => handleJoin(act.id)}
                      className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all ${
                        isJoined 
                          ? 'bg-green-50 border border-green-200 text-green-600 cursor-not-allowed' 
                          : 'bg-brand-primary text-brand-white hover:bg-brand-primary/95'
                      }`}
                    >
                      {isJoined ? 'Joined' : 'Join'}
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* HOST MODAL */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 bg-brand-dark/40 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-brand-white border border-brand-accent p-6 rounded-2xl shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center border-b border-brand-accent pb-2">
                <h3 className="font-serif text-xl font-bold text-brand-dark">Schedule New Activity</h3>
                <button onClick={() => setShowCreateModal(false)} className="text-brand-dark/50 hover:text-brand-dark"><X size={18} /></button>
              </div>

              {formError && (
                <div className="p-3 bg-red-50 text-red-600 text-xs rounded-xl font-bold border border-red-200">
                  {formError}
                </div>
              )}
              {formSuccess && (
                <div className="p-3 bg-green-50 text-green-700 text-xs rounded-xl font-bold border border-green-200">
                  {formSuccess}
                </div>
              )}

              <form onSubmit={handleCreateActivity} className="space-y-3 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Activity Title</label>
                  <input 
                    type="text" required placeholder="Urban Afforestation Drive"
                    value={newActivity.title} onChange={e => setNewActivity({...newActivity, title: e.target.value})}
                    className="w-full px-3 py-2 border border-brand-accent bg-brand-bg rounded-xl focus:outline-none focus:border-brand-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Description</label>
                  <textarea 
                    required rows="3" placeholder="Explain the volunteering objectives..."
                    value={newActivity.description} onChange={e => setNewActivity({...newActivity, description: e.target.value})}
                    className="w-full px-3 py-2 border border-brand-accent bg-brand-bg rounded-xl focus:outline-none focus:border-brand-primary"
                  ></textarea>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Date</label>
                    <input 
                      type="date" required
                      value={newActivity.date} onChange={e => setNewActivity({...newActivity, date: e.target.value})}
                      className="w-full px-3 py-2 border border-brand-accent bg-brand-bg rounded-xl focus:outline-none focus:border-brand-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Location</label>
                    <input 
                      type="text" required placeholder="Lalbagh, Main gate"
                      value={newActivity.location} onChange={e => setNewActivity({...newActivity, location: e.target.value})}
                      className="w-full px-3 py-2 border border-brand-accent bg-brand-bg rounded-xl focus:outline-none focus:border-brand-primary"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Focus Category</label>
                    <select
                      value={newActivity.category} onChange={e => setNewActivity({...newActivity, category: e.target.value})}
                      className="w-full px-3 py-2 border border-brand-accent bg-brand-bg rounded-xl focus:outline-none focus:border-brand-primary"
                    >
                      {CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Max Volunteers</label>
                    <input 
                      type="number" required
                      value={newActivity.maxParticipants} onChange={e => setNewActivity({...newActivity, maxParticipants: Number(e.target.value)})}
                      className="w-full px-3 py-2 border border-brand-accent bg-brand-bg rounded-xl focus:outline-none focus:border-brand-primary"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 border-t border-brand-accent/50 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Trees Target (Environment)</label>
                    <input 
                      type="number"
                      value={newActivity.treesPlanted} onChange={e => setNewActivity({...newActivity, treesPlanted: Number(e.target.value)})}
                      className="w-full px-3 py-2 border border-brand-accent bg-brand-bg rounded-xl focus:outline-none focus:border-brand-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Teaching Hours Target (Education)</label>
                    <input 
                      type="number"
                      value={newActivity.teachingHours} onChange={e => setNewActivity({...newActivity, teachingHours: Number(e.target.value)})}
                      className="w-full px-3 py-2 border border-brand-accent bg-brand-bg rounded-xl focus:outline-none focus:border-brand-primary"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-brand-primary text-brand-white font-semibold rounded-xl text-sm hover:bg-brand-primary/95 transition-all mt-4"
                >
                  Create Activity & Notify Members
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DETAIL MODAL */}
      <AnimatePresence>
        {selectedActivity && (
          <div className="fixed inset-0 z-50 bg-brand-dark/40 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-xl bg-brand-white border border-brand-accent rounded-2xl shadow-xl overflow-hidden max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 bg-brand-accent/20 border-b border-brand-accent/50 flex justify-between items-center">
                <span className="text-[10px] bg-brand-primary/10 text-brand-primary font-bold px-2 py-0.5 rounded-full uppercase">{selectedActivity.category}</span>
                <button onClick={() => setSelectedActivity(null)} className="text-brand-dark/50 hover:text-brand-dark"><X size={18} /></button>
              </div>

              <div className="p-6 space-y-6">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-brand-dark">{selectedActivity.title}</h2>
                  
                  {/* Organizer profile block */}
                  {selectedActivity.organizer && (
                    <div className="flex items-center gap-2 mt-3 p-2 bg-brand-bg rounded-xl border border-brand-accent/30 w-fit text-xs font-semibold text-brand-dark">
                      <img src={selectedActivity.organizer.avatar} className="w-5 h-5 rounded-full" alt="" />
                      <span>Organized by: {selectedActivity.organizer.name} ({selectedActivity.organizer.role})</span>
                    </div>
                  )}

                  <p className="text-sm text-brand-dark/70 mt-4 leading-relaxed">{selectedActivity.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs bg-brand-bg p-4 rounded-xl border border-brand-accent/40">
                  <span className="flex items-center gap-2 text-brand-dark/65"><Calendar size={14} className="text-brand-primary" /> {selectedActivity.date}</span>
                  <span className="flex items-center gap-2 text-brand-dark/65"><MapPin size={14} className="text-brand-primary" /> {selectedActivity.location}</span>
                  {selectedActivity.treesPlanted > 0 && <span className="flex items-center gap-2 font-bold text-green-700">🌲 Target: {selectedActivity.treesPlanted} Trees</span>}
                  {selectedActivity.teachingHours > 0 && <span className="flex items-center gap-2 font-bold text-indigo-700">📚 Target: {selectedActivity.teachingHours} Teaching Hrs</span>}
                </div>

                {/* Volunteers enrolled */}
                <div>
                  <h4 className="font-serif font-bold text-base text-brand-dark mb-3">Enrolled Volunteers ({selectedActivity.participants.length} / {selectedActivity.maxParticipants})</h4>
                  <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-1.5 bg-brand-bg/50 rounded-xl border border-brand-accent/30">
                    {selectedActivity.participants.length === 0 ? (
                      <p className="text-xs text-brand-dark/40 italic p-1">No volunteers joined yet. Be the first!</p>
                    ) : (
                      selectedActivity.participantProfiles?.map(m => (
                        <div key={m.uid} className="flex items-center gap-1.5 p-1 bg-brand-white rounded-lg border border-brand-accent/40 text-[10px] font-semibold text-brand-dark">
                          <img src={m.avatar} className="w-5 h-5 rounded-full" alt="" />
                          <span>{m.name.split(' ')[0]}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="border-t border-brand-accent/50 pt-4 flex gap-3">
                  {isAuthenticated && selectedActivity.status !== 'completed' && (
                    <button
                      disabled={selectedActivity.participants.includes(user?.uid)}
                      onClick={() => handleJoin(selectedActivity.id)}
                      className={`flex-grow py-2.5 text-sm font-semibold rounded-xl transition-all text-center ${
                        selectedActivity.participants.includes(user?.uid)
                          ? 'bg-green-50 border border-green-200 text-green-600 cursor-not-allowed'
                          : 'bg-brand-primary text-brand-white hover:bg-brand-primary/95'
                      }`}
                    >
                      {selectedActivity.participants.includes(user?.uid) ? 'Registered for Activity' : 'Enroll as Volunteer'}
                    </button>
                  )}

                  {/* Organizer / NGO complete button */}
                  {isAuthenticated && selectedActivity.status !== 'completed' && (selectedActivity.organizerId === user?.uid || isNGO) && (
                    <button
                      onClick={() => handleComplete(selectedActivity.id)}
                      className="px-6 py-2.5 bg-green-600 text-brand-white font-semibold rounded-xl text-sm hover:bg-green-700 transition-colors"
                    >
                      Complete & Reward
                    </button>
                  )}
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
