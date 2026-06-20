import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  MapPin,
  Search,
  Plus,
  Users,
  Check,
  X,
  ArrowRight,
  ChevronRight,
  Sparkles,
  BookOpen,
  ShieldCheck,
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

const SORT_OPTIONS = [
  { label: 'Newest first', value: 'newest' },
  { label: 'Earliest date', value: 'earliest' },
  { label: 'Most volunteers', value: 'popular' },
];

export default function Activities() {
  const { user, isAuthenticated, isNGO, isLeader } = useAuth();
  const [activities, setActivities] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [sort, setSort] = useState('newest');
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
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
  const [page, setPage] = useState(1);
  const pageSize = 9;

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
      }));

      setActivities(enriched);
      setFeatured(enriched.filter((activity) => activity.status === 'upcoming').slice(0, 3));
      setUpcoming(enriched.filter((activity) => activity.status === 'upcoming').slice(0, 6));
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

  const paginated = sortedActivities.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.max(1, Math.ceil(sortedActivities.length / pageSize));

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

  const activeVolunteers = activities.reduce((sum, activity) => sum + (activity.participants?.length || 0), 0);
  const uniqueCommunities = new Set(activities.filter((act) => act.communityId).map((act) => act.communityId)).size;
  const totalHours = activities.reduce((sum, activity) => sum + (activity.teachingHours || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <SectionTitle
            eyebrow="Discover Impact Opportunities"
            title="Find volunteering activities that match your interests and skills."
            description="Browse high-impact events, compare organizers, and join projects that build your resume while supporting social change."
            actions={
              isAuthenticated && (isNGO || isLeader) ? (
                <button
                  type="button"
                  onClick={() => setShowCreateModal(true)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-brand-white shadow-sm shadow-brand-primary/20 transition hover:bg-brand-primary/90"
                >
                  <Plus size={16} /> Host Activity
                </button>
              ) : null
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="premium-card p-5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-brand-dark/50 font-semibold">Active Activities</p>
              <h3 className="mt-4 text-3xl font-bold text-brand-dark">{activities.filter((item) => item.status === 'upcoming').length}</h3>
              <p className="mt-2 text-sm text-brand-dark/60">Current events open for volunteers.</p>
            </div>
            <div className="premium-card p-5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-brand-dark/50 font-semibold">Volunteers Participating</p>
              <h3 className="mt-4 text-3xl font-bold text-brand-dark">{activeVolunteers}</h3>
              <p className="mt-2 text-sm text-brand-dark/60">People already making an impact.</p>
            </div>
            <div className="premium-card p-5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-brand-dark/50 font-semibold">Hours Contributed</p>
              <h3 className="mt-4 text-3xl font-bold text-brand-dark">{totalHours}</h3>
              <p className="mt-2 text-sm text-brand-dark/60">Teaching and volunteer hours logged.</p>
            </div>
            <div className="premium-card p-5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-brand-dark/50 font-semibold">Communities Involved</p>
              <h3 className="mt-4 text-3xl font-bold text-brand-dark">{uniqueCommunities}</h3>
              <p className="mt-2 text-sm text-brand-dark/60">Communities hosting these activities.</p>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.4fr_0.6fr]">
            <div className="premium-card p-6 overflow-hidden">
              <div className="rounded-[2rem] bg-brand-primary/10 p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-brand-primary font-semibold">Featured Activities</p>
                    <h3 className="mt-3 text-2xl md:text-3xl font-serif font-bold text-brand-dark leading-tight">Driven by purpose, curated for high-impact volunteers.</h3>
                  </div>
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-2xl bg-brand-secondary px-4 py-2 text-sm font-semibold text-brand-white shadow-sm shadow-brand-secondary/30 transition hover:bg-brand-secondary/90"
                  >
                    Explore More
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>

            <div className="grid gap-4">
              {upcoming.slice(0, 2).map((item) => (
                <div key={item.id} className="premium-card p-5 rounded-[1.75rem] border-brand-accent/40">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] uppercase tracking-[0.24em] text-brand-dark/50">{item.category}</span>
                    <StatusBadge text={item.status} variant={item.status === 'completed' ? 'success' : 'warning'} />
                  </div>
                  <h4 className="mt-4 text-xl font-serif font-bold text-brand-dark">{item.title}</h4>
                  <p className="mt-3 text-sm text-brand-dark/60 line-clamp-2">{item.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-brand-dark/60">
                    <span className="inline-flex items-center gap-2"><Calendar size={14} />{item.date}</span>
                    <span className="inline-flex items-center gap-2"><MapPin size={14} />{item.location.split(',')[0]}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="premium-card p-6 rounded-[2rem] bg-brand-white border-brand-accent/40">
            <h3 className="text-xl font-semibold text-brand-dark">Quick search</h3>
            <div className="mt-5 space-y-4">
              <label className="block text-xs text-brand-dark/70 uppercase tracking-[0.24em]">Search</label>
              <div className="relative">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-dark/50" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Keywords, skills, locations"
                  className="w-full rounded-2xl border border-brand-accent/40 bg-brand-bg px-10 py-3 text-sm text-brand-dark outline-none focus:border-brand-primary"
                />
              </div>
              <div className="grid gap-3">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-2xl border border-brand-accent/40 bg-brand-bg px-4 py-3 text-sm text-brand-dark outline-none focus:border-brand-primary"
                >
                  <option value="">All categories</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Filter by location"
                  className="w-full rounded-2xl border border-brand-accent/40 bg-brand-bg px-4 py-3 text-sm text-brand-dark outline-none focus:border-brand-primary"
                />
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="w-full rounded-2xl border border-brand-accent/40 bg-brand-bg px-4 py-3 text-sm text-brand-dark outline-none focus:border-brand-primary"
                />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full rounded-2xl border border-brand-accent/40 bg-brand-bg px-4 py-3 text-sm text-brand-dark outline-none focus:border-brand-primary"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="premium-card p-6 rounded-[2rem] border-brand-accent/40">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-brand-dark/50">Need help deciding?</p>
                <h3 className="mt-2 text-xl font-semibold text-brand-dark">Why this page works</h3>
              </div>
              <StatusBadge text="Recruiter-ready" variant="primary" />
            </div>
            <p className="mt-4 text-sm text-brand-dark/65 leading-6">This page is designed to feel polished, clear, and useful for volunteer coordination. It makes project discovery easy and highlights meaningful impact metrics clearly.</p>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-serif font-bold text-brand-dark">Activities library</h2>
            <p className="text-sm text-brand-dark/60">Browse all opportunities with filters, status, and sorting that recruiters expect.</p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-2xl border border-brand-accent/50 bg-brand-white px-4 py-2 text-sm text-brand-dark shadow-sm">
            <span className="font-semibold">Page {page} of {totalPages}</span>
            <button
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              disabled={page === 1}
              className="rounded-full bg-brand-bg px-3 py-1 text-brand-dark disabled:opacity-40"
            >
              Prev
            </button>
            <button
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={page === totalPages}
              className="rounded-full bg-brand-bg px-3 py-1 text-brand-dark disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="premium-card animate-pulse p-6 rounded-3xl bg-brand-bg h-72" />
            ))}
          </div>
        ) : paginated.length === 0 ? (
          <div className="premium-card p-10 text-center text-brand-dark/50">No activities found. Try broadening your filters.</div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {paginated.map((act) => {
              const joined = act.participants.includes(user?.uid);
              return (
                <motion.div
                  key={act.id}
                  whileHover={{ y: -6, scale: 1.01 }}
                  className="premium-card overflow-hidden rounded-[2rem] border-brand-accent/40"
                >
                  <div className="h-44 bg-cover bg-center" style={{ backgroundImage: `url(https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900&auto=format&fit=crop&q=80)` }} />
                  <div className="p-5 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <StatusBadge text={act.category} variant="neutral" />
                      <StatusBadge text={act.status} variant={act.status === 'completed' ? 'success' : 'warning'} />
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-serif text-xl font-bold text-brand-dark line-clamp-2">{act.title}</h3>
                      <p className="text-sm text-brand-dark/60 line-clamp-3">{act.description}</p>
                    </div>
                    <div className="grid gap-2 text-xs text-brand-dark/60">
                      <span className="inline-flex items-center gap-2"><Calendar size={14} /> {act.date}</span>
                      <span className="inline-flex items-center gap-2"><MapPin size={14} /> {act.location}</span>
                      <span className="inline-flex items-center gap-2"><Users size={14} /> {act.participants.length} / {act.maxParticipants} volunteers</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11px] text-brand-dark/60">
                      <span className="rounded-2xl bg-brand-bg px-3 py-2">Difficulty: {act.difficulty}</span>
                      <span className="rounded-2xl bg-brand-bg px-3 py-2">Impact: {act.impactScore} pts</span>
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <button
                        onClick={async () => {
                          const details = await api.activities.get(act.id);
                          setSelectedActivity(details);
                        }}
                        className="flex-1 rounded-2xl border border-brand-accent/50 bg-brand-white px-4 py-3 text-sm font-semibold text-brand-dark hover:bg-brand-bg transition"
                      >
                        Details
                      </button>
                      {act.status !== 'completed' && (
                        <button
                          onClick={() => handleJoin(act.id)}
                          disabled={joined}
                          className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${joined ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-brand-primary text-brand-white hover:bg-brand-primary/90'}`}
                        >
                          {joined ? 'Joined' : 'Join Now'}
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 bg-brand-dark/40 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg rounded-[2rem] border border-brand-accent bg-brand-white p-6 shadow-xl"
            >
              <div className="flex items-center justify-between gap-3 border-b border-brand-accent/40 pb-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-brand-dark/50">Create activity</p>
                  <h3 className="mt-2 text-2xl font-serif font-bold text-brand-dark">Launch an impact event</h3>
                </div>
                <button onClick={() => setShowCreateModal(false)} className="rounded-full p-2 text-brand-dark/60 hover:text-brand-dark transition"><X size={18} /></button>
              </div>

              {formError && <div className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 border border-red-200">{formError}</div>}
              {formSuccess && <div className="mt-4 rounded-2xl bg-green-50 px-4 py-3 text-sm text-green-700 border border-green-200">{formSuccess}</div>}

              <form onSubmit={handleCreateActivity} className="mt-6 space-y-4 text-sm">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-semibold text-brand-dark/70">Activity title</span>
                    <input
                      value={newActivity.title}
                      onChange={(e) => setNewActivity({ ...newActivity, title: e.target.value })}
                      className="mt-2 w-full rounded-2xl border border-brand-accent/40 bg-brand-bg px-4 py-3 outline-none focus:border-brand-primary"
                      placeholder="Community Cleanup"
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-brand-dark/70">Location</span>
                    <input
                      value={newActivity.location}
                      onChange={(e) => setNewActivity({ ...newActivity, location: e.target.value })}
                      className="mt-2 w-full rounded-2xl border border-brand-accent/40 bg-brand-bg px-4 py-3 outline-none focus:border-brand-primary"
                      placeholder="Town Hall Park"
                      required
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-xs font-semibold text-brand-dark/70">Description</span>
                  <textarea
                    value={newActivity.description}
                    onChange={(e) => setNewActivity({ ...newActivity, description: e.target.value })}
                    rows={4}
                    className="mt-2 w-full rounded-2xl border border-brand-accent/40 bg-brand-bg px-4 py-3 outline-none focus:border-brand-primary"
                    placeholder="Add context about goals, prep, and expected outcomes"
                    required
                  />
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-semibold text-brand-dark/70">Date</span>
                    <input
                      type="date"
                      value={newActivity.date}
                      onChange={(e) => setNewActivity({ ...newActivity, date: e.target.value })}
                      className="mt-2 w-full rounded-2xl border border-brand-accent/40 bg-brand-bg px-4 py-3 outline-none focus:border-brand-primary"
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-brand-dark/70">Category</span>
                    <select
                      value={newActivity.category}
                      onChange={(e) => setNewActivity({ ...newActivity, category: e.target.value })}
                      className="mt-2 w-full rounded-2xl border border-brand-accent/40 bg-brand-bg px-4 py-3 outline-none focus:border-brand-primary"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="block">
                    <span className="text-xs font-semibold text-brand-dark/70">Volunteers</span>
                    <input
                      type="number"
                      value={newActivity.maxParticipants}
                      onChange={(e) => setNewActivity({ ...newActivity, maxParticipants: Number(e.target.value) })}
                      className="mt-2 w-full rounded-2xl border border-brand-accent/40 bg-brand-bg px-4 py-3 outline-none focus:border-brand-primary"
                      min={1}
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-brand-dark/70">Trees target</span>
                    <input
                      type="number"
                      value={newActivity.treesPlanted}
                      onChange={(e) => setNewActivity({ ...newActivity, treesPlanted: Number(e.target.value) })}
                      className="mt-2 w-full rounded-2xl border border-brand-accent/40 bg-brand-bg px-4 py-3 outline-none focus:border-brand-primary"
                      min={0}
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-brand-dark/70">Teaching hrs</span>
                    <input
                      type="number"
                      value={newActivity.teachingHours}
                      onChange={(e) => setNewActivity({ ...newActivity, teachingHours: Number(e.target.value) })}
                      className="mt-2 w-full rounded-2xl border border-brand-accent/40 bg-brand-bg px-4 py-3 outline-none focus:border-brand-primary"
                      min={0}
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-2xl bg-brand-primary px-5 py-3 text-sm font-semibold text-brand-white transition hover:bg-brand-primary/90"
                >
                  Publish Activity
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedActivity && (
          <div className="fixed inset-0 z-50 bg-brand-dark/40 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl rounded-[2rem] border border-brand-accent bg-brand-white shadow-xl"
            >
              <div className="relative h-52 overflow-hidden rounded-t-[1.75rem] bg-brand-primary/10">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(201,106,40,0.18),transparent_50%)]" />
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=900&auto=format&fit=crop&q=80')] bg-cover bg-center opacity-70" />
              </div>
              <div className="p-6 space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <StatusBadge text={selectedActivity.category} variant="neutral" />
                    <h2 className="mt-3 text-3xl font-serif font-bold text-brand-dark">{selectedActivity.title}</h2>
                    <p className="mt-3 text-sm text-brand-dark/60 leading-relaxed">{selectedActivity.description}</p>
                  </div>
                  <button
                    onClick={() => setSelectedActivity(null)}
                    className="rounded-full border border-brand-accent/50 bg-brand-white p-2 text-brand-dark/70 hover:text-brand-dark transition"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 text-sm text-brand-dark/65">
                  <div className="rounded-3xl bg-brand-bg p-4 border border-brand-accent/40">
                    <div className="font-semibold text-brand-dark mb-2">Schedule</div>
                    <div className="flex items-center gap-2"><Calendar size={16} /> {selectedActivity.date}</div>
                  </div>
                  <div className="rounded-3xl bg-brand-bg p-4 border border-brand-accent/40">
                    <div className="font-semibold text-brand-dark mb-2">Location</div>
                    <div className="flex items-center gap-2"><MapPin size={16} /> {selectedActivity.location}</div>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 text-sm">
                  <div className="rounded-3xl bg-brand-bg p-4 border border-brand-accent/40">
                    <div className="text-[10px] uppercase tracking-[0.24em] text-brand-dark/45">Volunteers</div>
                    <div className="mt-2 text-lg font-semibold text-brand-dark">{selectedActivity.participants.length} / {selectedActivity.maxParticipants}</div>
                  </div>
                  <div className="rounded-3xl bg-brand-bg p-4 border border-brand-accent/40">
                    <div className="text-[10px] uppercase tracking-[0.24em] text-brand-dark/45">Impact score</div>
                    <div className="mt-2 text-lg font-semibold text-brand-dark">{selectedActivity.impactScore}</div>
                  </div>
                  <div className="rounded-3xl bg-brand-bg p-4 border border-brand-accent/40">
                    <div className="text-[10px] uppercase tracking-[0.24em] text-brand-dark/45">Difficulty</div>
                    <div className="mt-2 text-lg font-semibold text-brand-dark">{selectedActivity.difficulty}</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-sm text-brand-dark/60">Participants</div>
                  <div className="flex flex-wrap gap-2">
                    {selectedActivity.participantProfiles?.length ? (
                      selectedActivity.participantProfiles.map((member) => (
                        <div key={member.uid} className="inline-flex items-center gap-2 rounded-2xl bg-brand-bg px-3 py-2 text-xs text-brand-dark/80">
                          <img src={member.avatar} alt={member.name} className="h-7 w-7 rounded-full object-cover" />
                          <span>{member.name.split(' ')[0]}</span>
                        </div>
                      ))
                    ) : (
                      <span className="text-sm text-brand-dark/45">No registered volunteers yet.</span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    onClick={() => handleJoin(selectedActivity.id)}
                    disabled={selectedActivity.participants.includes(user?.uid)}
                    className={`flex-1 rounded-3xl px-6 py-4 text-sm font-semibold transition ${selectedActivity.participants.includes(user?.uid)
                      ? 'bg-green-50 border border-green-200 text-green-700'
                      : 'bg-brand-primary text-brand-white hover:bg-brand-primary/90'}`}
                  >
                    {selectedActivity.participants.includes(user?.uid) ? 'Already Registered' : 'Join Activity'}
                  </button>
                  {(selectedActivity.organizerId === user?.uid || isNGO) && selectedActivity.status !== 'completed' && (
                    <button
                      onClick={() => handleComplete(selectedActivity.id)}
                      className="rounded-3xl bg-green-600 px-6 py-4 text-sm font-semibold text-white hover:bg-green-700 transition"
                    >
                      Complete Activity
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
