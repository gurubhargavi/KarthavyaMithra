import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  MapPin,
  Search,
  Plus,
  Users,
  X,
  ChevronRight,
  Sparkles,
  TreePine,
  Heart,
  GraduationCap,
  Droplets,
  Wrench,
  Dumbbell,
  Globe,
  Lightbulb,
  BookOpen,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import SectionTitle from '../components/ui/SectionTitle';
import StatusBadge from '../components/ui/StatusBadge';

const CATEGORIES = [
  'Tree Plantation',
  'Blood Donation',
  'Community Clean-up',
  'Teaching Children',
  'Awareness Campaigns',
  'Skill Workshops',
  'Study Groups',
  'Fitness Groups',
  'NGO Programs',
];

const CATEGORY_IMAGES = {
  'Tree Plantation': 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&auto=format&fit=crop&q=80',
  'Blood Donation': 'https://images.unsplash.com/photo-1615461066841-6116e61058f4?w=800&auto=format&fit=crop&q=80',
  'Community Clean-up': 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800&auto=format&fit=crop&q=80',
  'Teaching Children': 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800&auto=format&fit=crop&q=80',
  'Awareness Campaigns': 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800&auto=format&fit=crop&q=80',
  'Skill Workshops': 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&auto=format&fit=crop&q=80',
  'Study Groups': 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&auto=format&fit=crop&q=80',
  'Fitness Groups': 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&auto=format&fit=crop&q=80',
  'NGO Programs': 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800&auto=format&fit=crop&q=80',
};

const CATEGORY_ICONS = {
  'Tree Plantation': <TreePine size={16} />,
  'Blood Donation': <Droplets size={16} />,
  'Community Clean-up': <Heart size={16} />,
  'Teaching Children': <GraduationCap size={16} />,
  'Awareness Campaigns': <Globe size={16} />,
  'Skill Workshops': <Wrench size={16} />,
  'Study Groups': <BookOpen size={16} />,
  'Fitness Groups': <Dumbbell size={16} />,
  'NGO Programs': <Lightbulb size={16} />,
};

const DEFAULT_ACTIVITY_IMAGE = 'https://images.unsplash.com/photo-1509099836639-18ba1795216d?w=800&auto=format&fit=crop&q=80';

const SORT_OPTIONS = [
  { label: 'Newest first', value: 'newest' },
  { label: 'Earliest date', value: 'earliest' },
  { label: 'Most volunteers', value: 'popular' },
];

const ParticipantAvatars = ({ participants = [], max = 3 }) => {
  if (!participants.length) return null;
  const visible = participants.slice(0, max);
  const remaining = participants.length - max;
  return (
    <div className="flex items-center -space-x-2">
      {visible.map((p, i) => (
        <img
          key={p.uid || i}
          src={p.avatar || `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${p.name || i}`}
          alt={p.name || 'Volunteer'}
          className="w-8 h-8 rounded-full border-2 border-white object-cover shadow-sm hover:z-10 relative transition-transform hover:scale-110"
          loading="lazy"
        />
      ))}
      {remaining > 0 && (
        <div className="w-8 h-8 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-600 shadow-sm">
          +{remaining}
        </div>
      )}
    </div>
  );
};

export default function Activities() {
  const { user, isAuthenticated, isNGO, isLeader } = useAuth();
  const [activities, setActivities] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [sort, setSort] = useState('newest');
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAllActivities, setShowAllActivities] = useState(false);
  const [newActivity, setNewActivity] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
    category: 'Tree Plantation',
    maxParticipants: 20,
    treesPlanted: 0,
    teachingHours: 0,
  });
  const [formError, setFormError] = useState(null);
  const [formSuccess, setFormSuccess] = useState(null);

  const loadActivities = async () => {
    setLoading(true);
    try {
      const data = await api.activities.list({
        ...(category && { category }),
        ...(search && { search }),
        ...(location && { location }),
        ...(dateFilter && { date: dateFilter }),
      });

      const enriched = data.map((activity) => ({
        ...activity,
        impactScore: (activity.treesPlanted || 0) * 3 + (activity.teachingHours || 0) * 5,
        difficulty: activity.maxParticipants > 25 ? 'Low' : activity.maxParticipants > 12 ? 'Medium' : 'High',
        image: CATEGORY_IMAGES[activity.category] || DEFAULT_ACTIVITY_IMAGE,
      }));

      setActivities(enriched);
      setFeatured(enriched.filter((activity) => activity.status === 'upcoming').slice(0, 3));
    } catch (err) {
      console.error('Failed to load activities:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActivities();
  }, [category, search, location, dateFilter]);

  const sortedActivities = [...activities].sort((a, b) => {
    if (sort === 'earliest') return new Date(a.date) - new Date(b.date);
    if (sort === 'popular') return (b.participants?.length || 0) - (a.participants?.length || 0);
    return new Date(b.date) - new Date(a.date);
  });

  const displayedActivities = showAllActivities ? sortedActivities : featured;
  const activeVolunteers = activities.reduce((sum, activity) => sum + (activity.participants?.length || 0), 0);

  const handleJoin = async (id) => {
    if (!isAuthenticated) {
      alert('Please login first to join volunteering events!');
      return;
    }
    try {
      await api.activities.join(id);
      await loadActivities();
      if (selectedActivity?.id === id) {
        const fresh = await api.activities.get(id);
        setSelectedActivity(fresh);
      }
    } catch (err) {
      alert(err.message || 'Failed to join activity');
    }
  };

  const handleComplete = async (id) => {
    try {
      await api.activities.complete(id);
      await loadActivities();
      setSelectedActivity(null);
      alert('Activity completed and volunteer records updated.');
    } catch (err) {
      alert(err.message || 'Failed to complete activity');
    }
  };

  const handleCreateActivity = async (e) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!newActivity.title || !newActivity.description || !newActivity.date || !newActivity.location) {
      setFormError('Please fill out all fields.');
      return;
    }

    try {
      await api.activities.create(newActivity);
      setFormSuccess('Activity created successfully!');
      setNewActivity({
        title: '',
        description: '',
        date: '',
        location: '',
        category: 'Tree Plantation',
        maxParticipants: 20,
        treesPlanted: 0,
        teachingHours: 0,
      });
      await loadActivities();
      setTimeout(() => {
        setShowCreateModal(false);
        setFormSuccess(null);
      }, 1400);
    } catch (err) {
      setFormError(err.message || 'Failed to create activity');
    }
  };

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
              <Sparkles size={14} />
              <span className="text-xs font-semibold uppercase tracking-wider">Volunteer Opportunities</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Make an Impact Through Volunteering
            </h1>
            <p className="text-lg md:text-xl text-white/90 mb-8 max-w-2xl">
              Discover meaningful opportunities, join communities, and track your social impact journey.
            </p>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 backdrop-blur-sm">
                <Users size={16} />
                <span className="text-sm font-medium">{activeVolunteers}+ Active Volunteers</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 backdrop-blur-sm">
                <Calendar size={16} />
                <span className="text-sm font-medium">{activities.filter(a => a.status === 'upcoming').length} Upcoming Events</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Search & Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2 relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search activities..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-4 py-3 text-sm outline-none focus:border-indigo-500 focus:bg-white transition"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:bg-white transition"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location"
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:bg-white transition"
            />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:bg-white transition"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Featured Activities Section */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Featured Opportunities</h2>
              <p className="text-gray-600 mt-1">Handpicked activities making a real difference</p>
            </div>
          </div>

          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-2xl h-80 animate-pulse" />
              ))}
            </div>
          ) : featured.length === 0 ? (
            <div className="text-center py-16 bg-gray-50 rounded-2xl">
              <div className="text-6xl mb-4">📋</div>
              <p className="text-gray-600">No featured activities available.</p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featured.map((activity) => {
                const joined = activity.participants?.includes(user?.uid);
                return (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -4, transition: { duration: 0.2 } }}
                    className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 group"
                  >
                    {/* Image */}
                    <div className="relative h-48 overflow-hidden bg-gray-100">
                      <img
                        src={activity.image}
                        alt={activity.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                        onError={(e) => { e.target.src = DEFAULT_ACTIVITY_IMAGE; }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                      <div className="absolute top-3 left-3">
                        <StatusBadge text={activity.category} variant="neutral" />
                      </div>
                      <div className="absolute bottom-3 left-3 right-3">
                        <div className="flex items-center gap-2 text-xs text-white">
                          <Calendar size={12} />
                          {activity.date}
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-indigo-600 transition-colors">
                        {activity.title}
                      </h3>
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                        {activity.description}
                      </p>

                      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                        <MapPin size={14} />
                        <span className="truncate">{activity.location}</span>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-2">
                          <Users size={14} className="text-gray-400" />
                          <span className="text-xs text-gray-600">
                            {activity.participants?.length || 0}/{activity.maxParticipants}
                          </span>
                        </div>
                        <ParticipantAvatars participants={activity.participantProfiles} max={3} />
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleJoin(activity.id);
                        }}
                        disabled={joined || activity.status === 'completed'}
                        className={`w-full mt-4 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                          joined
                            ? 'bg-green-50 text-green-700 border border-green-200'
                            : activity.status === 'completed'
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'bg-indigo-600 text-white hover:bg-indigo-700'
                        }`}
                      >
                        {joined ? '✓ Joined' : activity.status === 'completed' ? 'Completed' : 'Join Now'}
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* View More Button */}
          {!showAllActivities && activities.length > 3 && (
            <div className="text-center mt-8">
              <button
                onClick={() => setShowAllActivities(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white border border-gray-200 text-gray-700 font-semibold hover:border-indigo-500 hover:text-indigo-600 transition shadow-sm"
              >
                View All Activities
                <ChevronRight size={18} />
              </button>
            </div>
          )}
          </div>

        {/* All Activities Section */}
        {showAllActivities && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">All Activities</h2>
                <p className="text-gray-600 mt-1">{activities.length} opportunities available</p>
              </div>
              <button
                onClick={() => setShowAllActivities(false)}
                className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                Show Less
              </button>
            </div>

            {loading ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-gray-100 rounded-2xl h-80 animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {sortedActivities.map((activity) => {
                  const joined = activity.participants?.includes(user?.uid);
                  return (
                    <motion.div
                      key={activity.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ y: -4, transition: { duration: 0.2 } }}
                      className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 group"
                    >
                      <div className="relative h-48 overflow-hidden bg-gray-100">
                        <img
                          src={activity.image}
                          alt={activity.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                          onError={(e) => { e.target.src = DEFAULT_ACTIVITY_IMAGE; }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                        <div className="absolute top-3 left-3">
                          <StatusBadge text={activity.category} variant="neutral" />
                        </div>
                        <div className="absolute bottom-3 left-3 right-3">
                          <div className="flex items-center gap-2 text-xs text-white">
                            <Calendar size={12} />
                            {activity.date}
                          </div>
                        </div>
                      </div>

                      <div className="p-5">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-indigo-600 transition-colors">
                          {activity.title}
                        </h3>
                        <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                          {activity.description}
                        </p>

                        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                          <MapPin size={14} />
                          <span className="truncate">{activity.location}</span>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                          <div className="flex items-center gap-2">
                            <Users size={14} className="text-gray-400" />
                            <span className="text-xs text-gray-600">
                              {activity.participants?.length || 0}/{activity.maxParticipants}
                            </span>
                          </div>
                          <ParticipantAvatars participants={activity.participantProfiles} max={3} />
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleJoin(activity.id);
                          }}
                          disabled={joined || activity.status === 'completed'}
                          className={`w-full mt-4 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                            joined
                              ? 'bg-green-50 text-green-700 border border-green-200'
                              : activity.status === 'completed'
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : 'bg-indigo-600 text-white hover:bg-indigo-700'
                          }`}
                        >
                          {joined ? '✓ Joined' : activity.status === 'completed' ? 'Completed' : 'Join Now'}
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Create Activity Button (FAB) */}
        {isAuthenticated && (isNGO || isLeader) && (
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

      {/* Create Activity Modal */}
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
                <h3 className="text-2xl font-bold text-gray-900">Create Activity</h3>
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

              <form onSubmit={handleCreateActivity} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-medium text-gray-700">Title</span>
                    <input
                      value={newActivity.title}
                      onChange={(e) => setNewActivity({ ...newActivity, title: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white transition"
                      placeholder="Activity title"
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium text-gray-700">Location</span>
                    <input
                      value={newActivity.location}
                      onChange={(e) => setNewActivity({ ...newActivity, location: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white transition"
                      placeholder="City, Venue"
                      required
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-sm font-medium text-gray-700">Description</span>
                  <textarea
                    value={newActivity.description}
                    onChange={(e) => setNewActivity({ ...newActivity, description: e.target.value })}
                    rows={4}
                    className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white transition"
                    placeholder="Describe the activity..."
                    required
                  />
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-medium text-gray-700">Date</span>
                    <input
                      type="date"
                      value={newActivity.date}
                      onChange={(e) => setNewActivity({ ...newActivity, date: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white transition"
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium text-gray-700">Category</span>
                    <select
                      value={newActivity.category}
                      onChange={(e) => setNewActivity({ ...newActivity, category: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white transition"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full bg-indigo-600 text-white rounded-lg px-4 py-3 font-semibold hover:bg-indigo-700 transition"
                >
                  Create Activity
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Activity Detail Modal */}
        <AnimatePresence>
          {selectedActivity && (
            <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-2xl bg-white rounded-2xl shadow-xl overflow-hidden"
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={selectedActivity.image || CATEGORY_IMAGES[selectedActivity.category] || DEFAULT_ACTIVITY_IMAGE}
                    alt={selectedActivity.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <button
                    onClick={() => setSelectedActivity(null)}
                    className="absolute top-4 right-4 p-2 bg-white/90 hover:bg-white rounded-lg transition"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="p-6 space-y-6 max-h-[calc(90vh-14rem)] overflow-y-auto">
                  <div>
                    <StatusBadge text={selectedActivity.category} variant="neutral" />
                    <h2 className="text-3xl font-bold text-gray-900 mt-3">{selectedActivity.title}</h2>
                    <p className="text-gray-600 mt-3 leading-relaxed">{selectedActivity.description}</p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                      <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Schedule</div>
                      <div className="flex items-center gap-2 text-gray-900">
                        <Calendar size={16} />
                        {selectedActivity.date}
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                      <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Location</div>
                      <div className="flex items-center gap-2 text-gray-900">
                        <MapPin size={16} />
                        {selectedActivity.location}
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                      <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Volunteers</div>
                      <div className="text-xl font-bold text-gray-900">
                        {selectedActivity.participants?.length || 0} / {selectedActivity.maxParticipants}
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                      <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Impact Score</div>
                      <div className="text-xl font-bold text-gray-900">{selectedActivity.impactScore}</div>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                      <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Difficulty</div>
                      <div className="text-xl font-bold text-gray-900">{selectedActivity.difficulty}</div>
                    </div>
                  </div>

                  {selectedActivity.participantProfiles?.length > 0 && (
                    <div>
                      <div className="text-sm font-medium text-gray-700 mb-3">Participants</div>
                      <div className="flex flex-wrap gap-2">
                        {selectedActivity.participantProfiles.map((member) => (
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
                      onClick={() => handleJoin(selectedActivity.id)}
                      disabled={selectedActivity.participants?.includes(user?.uid)}
                      className={`flex-1 rounded-xl px-6 py-3 font-semibold transition ${
                        selectedActivity.participants?.includes(user?.uid)
                          ? 'bg-green-50 text-green-700 border border-green-200'
                          : 'bg-indigo-600 text-white hover:bg-indigo-700'
                      }`}
                    >
                      {selectedActivity.participants?.includes(user?.uid) ? 'Already Registered' : 'Join Activity'}
                    </button>
                    {(selectedActivity.organizerId === user?.uid || isNGO) && selectedActivity.status !== 'completed' && (
                      <button
                        onClick={() => handleComplete(selectedActivity.id)}
                        className="rounded-xl bg-green-600 px-6 py-3 text-white font-semibold hover:bg-green-700 transition"
                      >
                        Complete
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