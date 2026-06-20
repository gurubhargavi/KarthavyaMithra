import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Search, Plus, Filter, ArrowRight, X, 
  MapPin, Calendar, Heart, ShieldAlert, Award 
} from 'lucide-react';

const COMMUNITY_TYPES = [
  'Education', 'Environment', 'Health', 'Sports', 
  'Technology', 'Women Empowerment', 'Rural Development', 'Entrepreneurship'
];

export default function Communities() {
  const { user, isAuthenticated } = useAuth();
  
  // Data States
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filter States
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  
  // Modal & Detail view states
  const [selectedCommunity, setSelectedCommunity] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCommunity, setNewCommunity] = useState({
    name: '', description: '', category: 'Education', bannerUrl: ''
  });
  const [formError, setFormError] = useState(null);
  
  // Discussion States
  const [detailTab, setDetailTab] = useState('overview'); // overview, discussion
  const [commentText, setCommentText] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  const handlePostDiscussion = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setPostingComment(true);
    try {
      const newDsc = await api.communities.postDiscussion(selectedCommunity.id, commentText);
      setSelectedCommunity(prev => ({
        ...prev,
        discussions: [...(prev.discussions || []), newDsc]
      }));
      setCommentText('');
    } catch (err) {
      alert(err.message || 'Failed to post comment');
    } finally {
      setPostingComment(false);
    }
  };

  const handleOpenDetails = async (id) => {
    try {
      const details = await api.communities.get(id);
      setDetailTab('overview');
      setCommentText('');
      setSelectedCommunity(details);
    } catch (err) {
      alert("Failed to load community details");
    }
  };

  const fetchCommunities = async () => {
    setLoading(true);
    try {
      const data = await api.communities.list({
        ...(category && { category }),
        ...(search && { search })
      });
      setCommunities(data);
    } catch (err) {
      console.error("Failed to load communities:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommunities();
  }, [category, search]);

  const handleJoinLeave = async (id, isJoined) => {
    if (!isAuthenticated) {
      alert("Please login first to participate!");
      return;
    }
    try {
      if (isJoined) {
        await api.communities.leave(id);
      } else {
        await api.communities.join(id);
      }
      fetchCommunities();
      if (selectedCommunity && selectedCommunity.id === id) {
        // Refresh details modal
        const fresh = await api.communities.get(id);
        setSelectedCommunity(fresh);
      }
    } catch (err) {
      alert(err.message || "Failed to update membership");
    }
  };

  const handleCreateCommunity = async (e) => {
    e.preventDefault();
    setFormError(null);
    if (!newCommunity.name || !newCommunity.description) {
      setFormError("Please fill out all required fields.");
      return;
    }

    try {
      await api.communities.create(newCommunity);
      setNewCommunity({ name: '', description: '', category: 'Education', bannerUrl: '' });
      setShowCreateModal(false);
      fetchCommunities();
    } catch (err) {
      setFormError(err.message || "Failed to create community");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* HEADER BAR */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-brand-white p-6 rounded-2xl border border-brand-accent/50">
        <div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-brand-dark">Impact Communities</h1>
          <p className="text-brand-dark/50 text-sm mt-1">Join specialized cohorts to coordinate activities, share findings, and drive change.</p>
        </div>
        
        {isAuthenticated && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2.5 bg-brand-primary text-brand-white font-semibold rounded-xl text-sm hover:bg-brand-primary/95 flex items-center gap-2 shadow-sm transition-all"
          >
            <Plus size={16} /> Create Community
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
            placeholder="Search communities by name or keyword..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-brand-bg border border-brand-accent rounded-xl text-sm focus:outline-none focus:border-brand-primary/60"
          />
        </div>

        {/* Category selector */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter size={16} className="text-brand-dark/50" />
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            className="w-full md:w-48 px-3 py-2 bg-brand-bg border border-brand-accent rounded-xl text-sm focus:outline-none focus:border-brand-primary/60"
          >
            <option value="">All Categories</option>
            {COMMUNITY_TYPES.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

      </div>

      {/* COMMUNITIES GRID */}
      {loading ? (
        <div className="text-center py-20 text-brand-dark/50">Loading communities...</div>
      ) : communities.length === 0 ? (
        <div className="text-center py-20 bg-brand-white border border-brand-accent/50 rounded-2xl text-brand-dark/50 text-sm">
          No communities found matching your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {communities.map(comm => {
            const isJoined = comm.members.includes(user?.uid);
            return (
              <motion.div 
                layoutId={`comm-card-${comm.id}`}
                key={comm.id} 
                className="premium-card overflow-hidden flex flex-col justify-between"
              >
                <div 
                  className="h-32 bg-cover bg-center cursor-pointer" 
                  style={{ backgroundImage: `url(${comm.bannerUrl})` }}
                  onClick={async () => {
                    const detail = await api.communities.get(comm.id);
                    setSelectedCommunity(detail);
                  }}
                ></div>
                
                <div className="p-5 flex-grow flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] bg-brand-primary/10 text-brand-primary font-bold px-2 py-0.5 rounded-full uppercase">{comm.category}</span>
                      <span className="text-xs text-brand-dark/45 font-medium flex items-center gap-1"><Users size={12} /> {comm.membersCount} members</span>
                    </div>
                    <h3 
                      onClick={async () => {
                        const detail = await api.communities.get(comm.id);
                        setSelectedCommunity(detail);
                      }}
                      className="font-serif text-xl font-bold text-brand-dark cursor-pointer hover:text-brand-primary transition-colors line-clamp-1"
                    >
                      {comm.name}
                    </h3>
                    <p className="text-xs text-brand-dark/60 line-clamp-3 leading-relaxed">{comm.description}</p>
                  </div>

                  <div className="flex gap-2 mt-6">
                    <button
                      onClick={async () => {
                        const detail = await api.communities.get(comm.id);
                        setSelectedCommunity(detail);
                      }}
                      className="flex-grow py-2 border border-brand-accent/80 hover:bg-brand-bg text-brand-dark text-xs font-semibold rounded-xl transition-all"
                    >
                      View Details
                    </button>
                    {isAuthenticated && (
                      <button
                        onClick={() => handleJoinLeave(comm.id, isJoined)}
                        className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all ${
                          isJoined 
                            ? 'border border-red-200 text-red-500 hover:bg-red-50' 
                            : 'bg-brand-primary text-brand-white hover:bg-brand-primary/95'
                        }`}
                      >
                        {isJoined ? 'Leave' : 'Join'}
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* CREATE MODAL */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 bg-brand-dark/40 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-brand-white border border-brand-accent p-6 rounded-2xl shadow-xl space-y-4"
            >
              <div className="flex justify-between items-center border-b border-brand-accent pb-2">
                <h3 className="font-serif text-xl font-bold text-brand-dark">Launch New Community</h3>
                <button onClick={() => setShowCreateModal(false)} className="text-brand-dark/50 hover:text-brand-dark"><X size={18} /></button>
              </div>

              {formError && (
                <div className="p-3 bg-red-50 text-red-600 text-xs rounded-xl font-bold border border-red-200">
                  {formError}
                </div>
              )}

              <form onSubmit={handleCreateCommunity} className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Community Name</label>
                  <input 
                    type="text" required placeholder="E.g., Coastal Cleanup Circle"
                    value={newCommunity.name} onChange={e => setNewCommunity({...newCommunity, name: e.target.value})}
                    className="w-full px-3 py-2 border border-brand-accent bg-brand-bg rounded-xl focus:outline-none focus:border-brand-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Focus Category</label>
                  <select
                    value={newCommunity.category} onChange={e => setNewCommunity({...newCommunity, category: e.target.value})}
                    className="w-full px-3 py-2 border border-brand-accent bg-brand-bg rounded-xl focus:outline-none focus:border-brand-primary"
                  >
                    {COMMUNITY_TYPES.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Banner Image URL (Optional)</label>
                  <input 
                    type="text" placeholder="https://images.unsplash.com/..."
                    value={newCommunity.bannerUrl} onChange={e => setNewCommunity({...newCommunity, bannerUrl: e.target.value})}
                    className="w-full px-3 py-2 border border-brand-accent bg-brand-bg rounded-xl focus:outline-none focus:border-brand-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Description</label>
                  <textarea 
                    required rows="4" placeholder="Briefly introduce the goals, schedule, and guidelines..."
                    value={newCommunity.description} onChange={e => setNewCommunity({...newCommunity, description: e.target.value})}
                    className="w-full px-3 py-2 border border-brand-accent bg-brand-bg rounded-xl focus:outline-none focus:border-brand-primary"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-brand-primary text-brand-white font-semibold rounded-xl text-sm hover:bg-brand-primary/95 transition-all mt-4"
                >
                  Create Community
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DETAIL MODAL */}
      <AnimatePresence>
        {selectedCommunity && (
          <div className="fixed inset-0 z-50 bg-brand-dark/40 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl bg-brand-white border border-brand-accent rounded-2xl shadow-xl overflow-hidden max-h-[90vh] overflow-y-auto"
            >
              <div className="h-44 bg-cover bg-center relative" style={{ backgroundImage: `url(${selectedCommunity.bannerUrl})` }}>
                <button 
                  onClick={() => setSelectedCommunity(null)}
                  className="absolute top-4 right-4 p-2 bg-brand-dark/50 hover:bg-brand-dark/75 text-brand-white rounded-full transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="p-6 space-y-6">
                <div>
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <span className="text-[10px] bg-brand-primary/10 text-brand-primary font-bold px-2 py-0.5 rounded-full uppercase">{selectedCommunity.category}</span>
                      <h2 className="font-serif text-2xl md:text-3xl font-bold text-brand-dark mt-2">{selectedCommunity.name}</h2>
                    </div>
                    {isAuthenticated && (
                      <button
                        onClick={() => handleJoinLeave(selectedCommunity.id, selectedCommunity.members.includes(user?.uid))}
                        className={`px-5 py-2 font-semibold rounded-xl text-sm transition-all ${
                          selectedCommunity.members.includes(user?.uid) 
                            ? 'border border-red-200 text-red-500 hover:bg-red-50' 
                            : 'bg-brand-primary text-brand-white hover:bg-brand-primary/95'
                        }`}
                      >
                        {selectedCommunity.members.includes(user?.uid) ? 'Leave Group' : 'Join Community'}
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-brand-dark/70 mt-4 leading-relaxed">{selectedCommunity.description}</p>
                </div>

                {/* Leader Section */}
                <div className="border-t border-brand-accent/50 pt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-serif font-bold text-base text-brand-dark mb-3">Community Members ({selectedCommunity.membersCount})</h4>
                    <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-1 bg-brand-bg/50 rounded-xl border border-brand-accent/30">
                      {selectedCommunity.memberProfiles?.map(m => (
                        <div key={m.uid} className="flex items-center gap-1.5 p-1 bg-brand-white rounded-lg border border-brand-accent/40 text-[10px] font-semibold text-brand-dark">
                          <img src={m.avatar} className="w-5 h-5 rounded-full" alt="" />
                          <span>{m.name.split(' ')[0]}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-serif font-bold text-base text-brand-dark mb-3">Hosted Activities</h4>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {selectedCommunity.activities?.length === 0 ? (
                        <p className="text-xs text-brand-dark/40 italic">No activities hosted yet.</p>
                      ) : (
                        selectedCommunity.activities?.map(act => (
                          <div key={act.id} className="p-2 bg-brand-bg rounded-lg border border-brand-accent/30 text-xs flex justify-between items-center">
                            <div>
                              <span className="font-bold text-brand-dark block">{act.title}</span>
                              <span className="text-[10px] text-brand-dark/40">{act.date}</span>
                            </div>
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${act.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-brand-primary/10 text-brand-primary'}`}>
                              {act.status}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
