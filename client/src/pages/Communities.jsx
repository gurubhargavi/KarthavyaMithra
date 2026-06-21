import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Search,
  Plus,
  X,
  ChevronRight,
  MapPin,
  Calendar,
  Star,
  TrendingUp,
  Sparkles,
  BookOpen,
  Heart,
  Zap,
  Shield,
  Leaf,
  Briefcase,
  Smile,
  Globe,
} from 'lucide-react';
import SectionTitle from '../components/ui/SectionTitle';
import StatusBadge from '../components/ui/StatusBadge';

const COMMUNITY_TYPES = [
  'Education',
  'Environment',
  'Health',
  'Sports',
  'Technology',
  'Women Empowerment',
  'Rural Development',
  'Entrepreneurship',
];

const CATEGORY_IMAGES = {
  'Education': 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&auto=format&fit=crop&q=80',
  'Environment': 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop&q=80',
  'Health': 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&auto=format&fit=crop&q=80',
  'Sports': 'https://images.unsplash.com/photo-1461896836934-bd45ba8fcf9b?w=800&auto=format&fit=crop&q=80',
  'Technology': 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&auto=format&fit=crop&q=80',
  'Women Empowerment': 'https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?w=800&auto=format&fit=crop&q=80',
  'Rural Development': 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800&auto=format&fit=crop&q=80',
  'Entrepreneurship': 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&auto=format&fit=crop&q=80',
};

const CATEGORY_ICONS = {
  'Education': <BookOpen size={16} />,
  'Environment': <Leaf size={16} />,
  'Health': <Heart size={16} />,
  'Sports': <Zap size={16} />,
  'Technology': <Globe size={16} />,
  'Women Empowerment': <Smile size={16} />,
  'Rural Development': <Briefcase size={16} />,
  'Entrepreneurship': <Shield size={16} />,
};

const DEFAULT_COMMUNITY_IMAGE = 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&auto=format&fit=crop&q=80';

const MemberAvatars = ({ members = [], max = 4 }) => {
  if (!members.length) return null;
  const visible = members.slice(0, max);
  const remaining = members.length - max;
  return (
    <div className="flex items-center -space-x-2">
      {visible.map((m, i) => (
        <img
          key={m.uid || i}
          src={m.avatar || `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${m.name || i}`}
          alt={m.name || 'Member'}
          className="w-7 h-7 rounded-full border-2 border-white object-cover shadow-sm hover:z-10 relative transition-transform hover:scale-110"
          loading="lazy"
        />
      ))}
      {remaining > 0 && (
        <div className="w-7 h-7 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-[9px] font-bold text-gray-600 shadow-sm">
          +{remaining}
        </div>
      )}
    </div>
  );
};

export default function Communities() {
  const { user, isAuthenticated } = useAuth();
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('trending');
  const [selectedCommunity, setSelectedCommunity] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCommunity, setNewCommunity] = useState({
    name: '',
    description: '',
    category: 'Education',
    bannerUrl: '',
  });
  const [formError, setFormError] = useState(null);
  const [formSuccess, setFormSuccess] = useState(null);

  const loadCommunities = async () => {
    setLoading(true);
    try {
      const data = await api.communities.list({
        ...(category && { category }),
        ...(search && { search }),
      });

      const enriched = data.map((community) => ({
        ...community,
        rating: Math.floor(Math.random() * 5) + 3,
        activitiesCount: Math.floor(Math.random() * 15) + 1,
        isNew: Math.random() > 0.7,
        isTrending: community.members.length >= 3,
        image: CATEGORY_IMAGES[community.category] || DEFAULT_COMMUNITY_IMAGE,
      }));

      setCommunities(enriched);
    } catch (err) {
      console.error('Failed to load communities:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCommunities();
  }, [category, search]);

  const getSortedCommunities = () => {
    const copy = [...communities];
    if (sortBy === 'trending') {
      return copy.filter((c) => c.isTrending).sort((a, b) => b.members.length - a.members.length);
    }
    if (sortBy === 'new') {
      return copy.filter((c) => c.isNew);
    }
    return copy.sort((a, b) => b.rating - a.rating);
  };

  const sortedCommunities = getSortedCommunities();
  const trendingCommunities = communities.filter((c) => c.isTrending).slice(0, 3);
  const newCommunities = communities.filter((c) => c.isNew).slice(0, 3);
  const recommendedCommunities = communities
    .filter((c) => user?.interests?.some((interest) => interest === c.category))
    .slice(0, 3);

  const handleJoinLeave = async (id, isJoined) => {
    if (!isAuthenticated) {
      alert('Please login to join communities!');
      return;
    }
    try {
      if (isJoined) {
        await api.communities.leave(id);
      } else {
        await api.communities.join(id);
      }
      await loadCommunities();
      if (selectedCommunity?.id === id) {
        const fresh = await api.communities.get(id);
        setSelectedCommunity(fresh);
      }
    } catch (err) {
      alert(err.message || 'Failed to update membership');
    }
  };

  const handleCreateCommunity = async (e) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!newCommunity.name || !newCommunity.description) {
      setFormError('Please fill out all required fields.');
      return;
    }

    try {
      await api.communities.create(newCommunity);
      setFormSuccess('Community created successfully!');
      setNewCommunity({
        name: '',
        description: '',
        category: 'Education',
        bannerUrl: '',
      });
      await loadCommunities();
      setTimeout(() => {
        setShowCreateModal(false);
        setFormSuccess(null);
      }, 1400);
    } catch (err) {
      setFormError(err.message || 'Failed to create community');
    }
  };

  const totalMembers = communities.reduce((sum, comm) => sum + comm.members.length, 0);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-teal-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 mb-6">
              <Users size={14} />
              <span className="text-xs font-semibold uppercase tracking-wider">Communities</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Find Your Community, Make a Difference
            </h1>
            <p className="text-lg md:text-xl text-white/90 mb-8 max-w-2xl">
              Connect with like-minded volunteers, collaborate on meaningful projects, and expand your network.
            </p>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 backdrop-blur-sm">
                <Users size={16} />
                <span className="text-sm font-medium">{totalMembers}+ Total Members</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 backdrop-blur-sm">
                <Calendar size={16} />
                <span className="text-sm font-medium">{communities.length} Active Communities</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Search & Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div className="lg:col-span-2 relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search communities..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-4 py-3 text-sm outline-none focus:border-indigo-500 focus:bg-white transition"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:bg-white transition"
            >
              <option value="">All Categories</option>
              {COMMUNITY_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Communities Grid */}
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-gray-100 rounded-2xl h-80 animate-pulse" />
            ))}
          </div>
        ) : sortedCommunities.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 rounded-2xl">
            <div className="text-6xl mb-4">🔍</div>
            <p className="text-gray-600">No communities found. Try broadening your search.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {sortedCommunities.map((community) => {
              const isJoined = community.members?.includes(user?.uid);
              return (
                <motion.div
                  key={community.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 group"
                >
                  {/* Banner Image */}
                  <div className="relative h-40 overflow-hidden bg-gray-100">
                    <img
                      src={community.image}
                      alt={community.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                      onError={(e) => { e.target.src = DEFAULT_COMMUNITY_IMAGE; }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute top-3 left-3">
                      <StatusBadge text={community.category} variant="neutral" />
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs text-white">
                        <Users size={12} />
                        {community.members.length} members
                      </div>
                      <div className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 backdrop-blur-sm px-2 py-0.5">
                        <Star size={10} className="fill-amber-400 text-amber-400" />
                        <span className="text-xs font-semibold text-amber-300">{community.rating}</span>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors">
                      {community.name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {community.description}
                    </p>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div className="flex items-center gap-2">
                        <MemberAvatars members={community.memberProfiles} max={4} />
                      </div>
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <Calendar size={12} />
                        {community.activitiesCount} activities
                      </span>
                    </div>

                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => handleJoinLeave(community.id, isJoined)}
                        className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                          isJoined
                            ? 'border border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
                            : 'bg-indigo-600 text-white hover:bg-indigo-700'
                        }`}
                      >
                        {isJoined ? 'Leave' : 'Join'}
                      </button>
                      <button
                        onClick={() => setSelectedCommunity(community)}
                        className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:border-indigo-500 hover:text-indigo-600 transition"
                      >
                        View
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Create Community Button (FAB) */}
        {isAuthenticated && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowCreateModal(true)}
            className="fixed bottom-8 right-8 w-14 h-14 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 flex items-center justify-center z-40"
          >
            <Plus size={24} />
          </motion.button>
        )}
      </div>

      {/* Create Community Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-white rounded-2xl shadow-xl p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900">Create Community</h3>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition"
                >
                  <X size={20} />
                </button>
              </div>

              {formError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                  {formError}
                </div>
              )}
              {formSuccess && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
                  {formSuccess}
                </div>
              )}

              <form onSubmit={handleCreateCommunity} className="space-y-4">
                <label className="block">
                  <span className="text-sm font-medium text-gray-700">Community Name</span>
                  <input
                    value={newCommunity.name}
                    onChange={(e) => setNewCommunity({ ...newCommunity, name: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white transition"
                    placeholder="My Community"
                    required
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-gray-700">Category</span>
                  <select
                    value={newCommunity.category}
                    onChange={(e) => setNewCommunity({ ...newCommunity, category: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white transition"
                  >
                    {COMMUNITY_TYPES.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-gray-700">Description</span>
                  <textarea
                    value={newCommunity.description}
                    onChange={(e) => setNewCommunity({ ...newCommunity, description: e.target.value })}
                    rows={4}
                    className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white transition"
                    placeholder="What is this community about?"
                    required
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-gray-700">Banner Image URL (optional)</span>
                  <input
                    value={newCommunity.bannerUrl}
                    onChange={(e) => setNewCommunity({ ...newCommunity, bannerUrl: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white transition"
                    placeholder="https://images.unsplash.com/..."
                  />
                </label>

                <button
                  type="submit"
                  className="w-full bg-indigo-600 text-white rounded-lg px-4 py-3 font-semibold hover:bg-indigo-700 transition"
                >
                  Create Community
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Community Detail Modal */}
      <AnimatePresence>
        {selectedCommunity && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl bg-white rounded-2xl shadow-xl overflow-hidden"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={selectedCommunity.image || CATEGORY_IMAGES[selectedCommunity.category] || DEFAULT_COMMUNITY_IMAGE}
                  alt={selectedCommunity.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <button
                  onClick={() => setSelectedCommunity(null)}
                  className="absolute top-4 right-4 p-2 bg-white/90 hover:bg-white rounded-lg transition"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 space-y-6 max-h-[calc(90vh-12rem)] overflow-y-auto">
                <div>
                  <StatusBadge text={selectedCommunity.category} variant="neutral" />
                  <h2 className="text-3xl font-bold text-gray-900 mt-3">{selectedCommunity.name}</h2>
                  <p className="text-gray-600 mt-3 leading-relaxed">{selectedCommunity.description}</p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Members</div>
                    <div className="text-xl font-bold text-gray-900">{selectedCommunity.members?.length || 0}</div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Activities</div>
                    <div className="text-xl font-bold text-gray-900">{selectedCommunity.activities?.length || 0}</div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Rating</div>
                    <div className="text-xl font-bold text-gray-900 flex items-center gap-1">
                      <Star size={14} className="fill-amber-500 text-amber-500" /> 4.8
                    </div>
                  </div>
                </div>

                {selectedCommunity.memberProfiles?.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-3">Community Members</div>
                    <div className="flex flex-wrap gap-2">
                      {selectedCommunity.memberProfiles.map((member) => (
                        <div
                          key={member.uid}
                          className="inline-flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg border border-gray-200"
                        >
                          <img
                            src={member.avatar}
                            alt={member.name}
                            className="h-6 w-6 rounded-full object-cover"
                            loading="lazy"
                          />
                          <span className="text-xs text-gray-700">{member.name?.split(' ')[0]}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-4 border-t border-gray-100">
                  <button
                    onClick={() => handleJoinLeave(selectedCommunity.id, selectedCommunity.members?.includes(user?.uid))}
                    className={`flex-1 rounded-xl px-6 py-3 font-semibold transition ${
                      selectedCommunity.members?.includes(user?.uid)
                        ? 'border border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    }`}
                  >
                    {selectedCommunity.members?.includes(user?.uid) ? 'Leave Community' : 'Join Community'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}