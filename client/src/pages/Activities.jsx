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
  MessageCircle,
  TrendingUp,
  User,
} from 'lucide-react';

import activity1 from '../assets/activity/activity1.png';
import activity2 from '../assets/activity/activity2.png';
import activity3 from '../assets/activity/activity3.png';
import activity4 from '../assets/activity/activity4.png';
import activity5 from '../assets/activity/activity5.png';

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

const activityImages = [activity1, activity2, activity3, activity4, activity5];

const ACTIVITY_IMAGES = {
  'Tree Plantation': activity1,
  'Blood Donation': activity2,
  'Community Clean-up': activity3,
  'Teaching Children': activity4,
  'Awareness Campaigns': activity5,
  'Skill Workshops': activity4,
  'Study Groups': activity5,
  'Fitness Groups': activity3,
  'NGO Programs': activity2,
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

const DEFAULT_ACTIVITY_IMAGE = activityImages[0];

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
        <div className="w-8 h-8 rounded-full border-2 border-white bg-brand-accent/30 flex items-center justify-center text-[10px] font-bold text-brand-dark/60 shadow-sm">
          +{remaining}
        </div>
      )}
    </div>
  );
};

export default function Activities() {
  const { user, isAuthenticated, isNGO, isLeader } = useAuth();
  const [activities, setActivities] = useState([]);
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
        image: ACTIVITY_IMAGES[activity.category] || DEFAULT_ACTIVITY_IMAGE,
      }));

      setActivities(enriched);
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

  const statistics = [
    { value: activeVolunteers, label: "Active Volunteers", desc: "Making a difference", icon: Users },
    { value: activities.length, label: "Activities", desc: "Available opportunities", icon: Sparkles },
    { value: activities.filter(a => a.status === 'upcoming').length, label: "Upcoming Events", desc: "Join them today", icon: Calendar },
    { value: Math.floor(activities.reduce((sum, a) => sum + (a.impactScore || 0), 0)), label: "Impact Points", desc: "Total social impact", icon: TrendingUp }
  ];

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20 grid grid-cols-1 lg:grid-cols-2 gap-10 md:gap-14 items-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="space-y-6"
        >
          <div className="inline-flex items-center gap-2 bg-brand-accent/50 text-brand-secondary px-4 py-1.5 rounded-full text-sm font-semibold backdrop-blur">
            <Sparkles size={16} className="text-brand-primary" />
            <span>Volunteer-ready activities you can join today</span>
          </div>

          <h4 className="text-lg md:text-xl font-medium text-brand-dark/80">
            Hello, {isAuthenticated ? user?.name : 'Volunteer'} 👋
          </h4>

          <h1 className="text-4xl md:text-6xl font-bold font-serif leading-[1.06] text-brand-dark">
            Find your next
            <br />
            <span className="text-brand-primary italic">hands-on</span>,
            <br />
            make a local impact
          </h1>

          <p className="text-base md:text-lg text-brand-dark/70 font-normal leading-relaxed max-w-xl">
            Explore activities by category, reserve your spot, and share progress with your community.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-accent/20 border border-brand-accent/30 backdrop-blur">
              <Users size={16} className="text-brand-primary" />
              <span className="text-sm font-semibold text-brand-dark">{activeVolunteers}+ Volunteers</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-accent/20 border border-brand-accent/30 backdrop-blur">
              <Calendar size={16} className="text-brand-primary" />
              <span className="text-sm font-semibold text-brand-dark">{activities.length} Activities</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => {
                const el = document.getElementById('activities-search');
                el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
              className="px-6 py-3 font-semibold bg-brand-primary text-brand-white rounded-xl hover:bg-brand-primary/90 hover:shadow-lg hover:shadow-brand-primary/10 transition-all duration-200 flex items-center gap-2 group"
              aria-label="Search activities"
            >
              <Search size={18} />
              Search Activities
            </button>

            <button
              onClick={() => {
                if (!isAuthenticated) {
                  alert('Please login to create activities!');
                  return;
                }
                if (!(isNGO || isLeader)) {
                  alert('Only NGOs or Leaders can create activities.');
                  return;
                }
                setShowCreateModal(true);
              }}
              className="px-6 py-3 font-semibold border border-brand-secondary/40 text-brand-secondary rounded-xl hover:bg-brand-accent/20 transition-all duration-200 flex items-center gap-2"
              aria-label="Create activity"
            >
              <Plus size={18} />
              Create Activity
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.08 }}
          className="relative"
        >
          <div className="absolute inset-0 bg-brand-accent/20 blur-3xl -z-10 rounded-full scale-75" />

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-3xl overflow-hidden border-4 border-brand-white bg-gradient-to-br from-brand-accent/20 to-brand-primary/10 shadow-xl">
              <img
                src={activityImages[0]}
                alt="Activity illustration"
                className="w-full h-full object-cover aspect-[4/5] scale-105 hover:scale-110 transition-transform duration-500"
                loading="lazy"
              />
            </div>
            <div className="rounded-[2.2rem] overflow-hidden border-4 border-brand-white bg-gradient-to-br from-brand-accent/20 to-brand-primary/10 shadow-xl mt-8">
              <img
                src={activityImages[1]}
                alt="Activity illustration"
                className="w-full h-full object-cover aspect-[4/5] scale-105 hover:scale-110 transition-transform duration-500"
                loading="lazy"
              />
            </div>
          </div>
        </motion.div>
      </section>

      {/* STATISTICS SECTION */}
      <section className="bg-brand-accent/30 py-16 border-y border-brand-accent/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold font-serif text-brand-dark">Activity Impact Overview</h2>
            <p className="text-brand-dark/60 mt-2">Track our collective volunteer contributions and community engagement.</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {statistics.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.4 }}
                  key={i} 
                  className="premium-card p-6 flex flex-col items-center text-center relative overflow-hidden group"
                >
                  <div className="p-3 bg-brand-accent/40 rounded-xl text-brand-primary mb-4 group-hover:scale-110 transition-transform">
                    <Icon size={24} />
                  </div>
                  <h3 className="text-3xl md:text-4xl font-bold text-brand-dark font-sans leading-none">{stat.value}</h3>
                  <span className="font-semibold text-brand-dark/80 mt-2 text-sm md:text-base">{stat.label}</span>
                  <span className="text-xs text-brand-dark/50 mt-1">{stat.desc}</span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Search & Filters */}
        <div className="premium-card p-6 mb-8">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2 relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-dark/40" />
              <input
                id="activities-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search activities..."
                className="w-full rounded-xl border border-brand-accent/30 bg-brand-bg pl-10 pr-4 py-3 text-sm outline-none focus:border-brand-primary focus:bg-brand-white transition"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-brand-accent/30 bg-brand-bg px-4 py-3 text-sm outline-none focus:border-brand-primary focus:bg-brand-white transition text-brand-dark"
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
              className="rounded-xl border border-brand-accent/30 bg-brand-bg px-4 py-3 text-sm outline-none focus:border-brand-primary focus:bg-brand-white transition text-brand-dark"
            />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border border-brand-accent/30 bg-brand-bg px-4 py-3 text-sm outline-none focus:border-brand-primary focus:bg-brand-white transition text-brand-dark"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Activities Grid */}
        {/* Featured Activities (custom 6-card grid) */}
        <div className="mt-10">
          <div className="text-center max-w-2xl mx-auto mb-6">
            <h2 className="text-2xl md:text-3xl font-bold font-serif text-brand-dark">Explore Featured Activities</h2>
            <p className="text-brand-dark/60 mt-2">Pick an activity, join the mission, and make a local impact.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {(
              [
                {
                  id: 'tree-plantation-drive',
                  title: 'Tree Plantation Drive',
                  category: 'Tree Plantation',
                  date: '2026-07-10',
                  time: '09:00 AM',
                  location: 'Bangalore, India',
                  organizer: 'Green Earth Volunteers',
                  description: 'Plant saplings, protect green cover, and nurture healthier neighborhoods.',
                  image: activity1,
                },
                {
                  id: 'beach-cleanup',
                  title: 'Beach Cleanup',
                  category: 'Community Clean-up',
                  date: '2026-07-18',
                  time: '06:30 AM',
                  location: 'Goa, India',
                  organizer: 'Ocean Care Collective',
                  description: 'Join a community cleanup to keep beaches clean and safe for everyone.',
                  image: activity3,
                },
                {
                  id: 'weekend-teaching-program',
                  title: 'Weekend Teaching Program',
                  category: 'Teaching Children',
                  date: '2026-07-24',
                  time: '04:00 PM',
                  location: 'Pune, India',
                  organizer: 'Youth Learning Network',
                  description: 'Help students learn with fun, structured tutoring sessions every weekend.',
                  image: activity4,
                },
                {
                  id: 'blood-donation-camp',
                  title: 'Blood Donation Camp',
                  category: 'Blood Donation',
                  date: '2026-08-01',
                  time: '09:30 AM',
                  location: 'Hyderabad, India',
                  organizer: 'Blood Donation Heroes',
                  description: 'Support lifesaving care by volunteering for blood donation drives.',
                  image: activity2,
                },
                {
                  id: 'food-distribution-drive',
                  title: 'Food Distribution Drive',
                  category: 'NGO Programs',
                  date: '2026-08-08',
                  time: '11:00 AM',
                  location: 'Chennai, India',
                  organizer: 'Community Nourish Team',
                  description: 'Distribute essentials to families in need with careful coordination and care.',
                  image: activity5,
                },
                {
                  id: 'digital-literacy-workshop',
                  title: 'Digital Literacy Workshop',
                  category: 'Awareness Campaigns',
                  date: '2026-08-15',
                  time: '03:30 PM',
                  location: 'Delhi, India',
                  organizer: 'Tech for Everyone Circle',
                  description: 'Learn basic digital skills—apps, safety, and practical online tools.',
                  image: activity5,
                },
              ]
            ).map((c) => {
              const joined = false;

              return (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -8, transition: { duration: 0.25, ease: 'easeOut' } }}
                  className="premium-card overflow-hidden rounded-2xl bg-brand-white shadow-md hover:shadow-xl border border-brand-accent/20 transition-all duration-300 group flex flex-col"
                >
                  <div className="p-5 flex flex-col flex-1">
                    <div>
                      <h3 className="text-lg font-bold font-serif text-brand-dark group-hover:text-brand-primary transition-colors leading-tight">
                        {c.title}
                      </h3>

                      <div className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest bg-brand-accent/15 border border-brand-accent/25 text-brand-primary">
                        {CATEGORY_ICONS[c.category]}
                        {c.category}
                      </div>
                    </div>

                    <div className="mt-4 space-y-2 text-xs text-brand-dark/60">
                      <div className="flex items-center gap-2 bg-brand-accent/20 px-2.5 py-1 rounded-md w-fit">
                        <Calendar size={11} className="text-brand-primary/60" />
                        <span>{formatDate(c.date)}</span>
                      </div>
                      <div className="flex items-center gap-2 bg-brand-accent/20 px-2.5 py-1 rounded-md w-fit">
                        <Clock size={11} className="text-brand-primary/60" />
                        <span>{c.time}</span>
                      </div>
                      <div className="flex items-center gap-2 bg-brand-accent/20 px-2.5 py-1 rounded-md">
                        <MapPin size={11} className="text-brand-primary/60" />
                        <span className="truncate">{c.location}</span>
                      </div>
                      <div className="flex items-center gap-2 bg-brand-accent/20 px-2.5 py-1 rounded-md w-full">
                        <User size={11} className="text-brand-primary/60" />
                        <span className="truncate">{c.organizer}</span>
                      </div>
                    </div>

                    <p className="text-sm text-brand-dark/70 leading-relaxed line-clamp-2 mt-3">{c.description}</p>

                    <div className="mt-auto pt-4 border-t border-brand-accent/30 flex gap-2.5">
                      <button
                        onClick={() => {
                          window.location.href = `/activity-chat/${c.id}`;
                        }}
                        className="flex-1 rounded-xl border-2 border-brand-accent/30 px-3 py-2.5 text-sm font-semibold text-brand-dark/80 hover:border-brand-primary hover:text-brand-primary hover:bg-brand-primary/5 transition-all duration-200 flex items-center justify-center gap-2"
                      >
                        <MessageCircle size={15} />
                        Chat
                      </button>

                      <button
                        onClick={() => {
                          if (!isAuthenticated) {
                            alert('Please login to join volunteering events!');
                            return;
                          }
                          // UI-only: featured cards don't override backend join.
                          alert('Use existing Firebase activities below to join and manage your participation.');
                        }}
                        className="flex-1 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 bg-brand-primary text-brand-white hover:bg-brand-primary/90 hover:shadow-lg hover:shadow-brand-primary/25"
                      >
                        Join / Leave
                      </button>
                    </div>
                  </div>

                  <div className="w-full">
                    <img
                      src={c.image}
                      alt={c.title}
                      loading="lazy"
                      className="w-full h-[200px] object-cover rounded-b-2xl"
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Preserve original Firebase activity list below */}
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-brand-accent/20 rounded-2xl h-[520px] animate-pulse" />
            ))}
          </div>
        ) : sortedActivities.length === 0 ? (
          <div className="text-center py-16 bg-brand-accent/10 rounded-2xl">
            <div className="text-6xl mb-4">📋</div>
            <p className="text-brand-dark/60">No activities available. Try adjusting your filters.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {sortedActivities.slice(0, 6).map((activity, index) => {
              const safeId = activity?.id ?? `activity-${index}`;
              const safeTitle = activity?.title || 'Untitled Activity';
              const safeCategory = activity?.category || 'Community Clean-up';
              const safeDate = activity?.date || '';
              const safeTime = activity?.time || '';
              const safeLocation = activity?.location || 'Location not specified';
              const safeOrganizer = activity?.organizerName || activity?.organizer || 'Community Lead';
              const safeVolunteersRequired = activity?.maxParticipants ?? 0;

              const joined = Array.isArray(activity?.participants)
                ? activity.participants.includes(user?.uid)
                : false;

              const image = ACTIVITY_IMAGES[safeCategory] || activityImages[index % activityImages.length] || DEFAULT_ACTIVITY_IMAGE;

              return (
                <motion.div
                  key={safeId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -6, transition: { duration: 0.2 } }}
                  className="premium-card overflow-hidden hover:shadow-xl hover:shadow-brand-primary/10 transition-all duration-300 group flex flex-col"
                >
                    {/* Cartoon Illustration Cover */}
                    <div className="relative h-44 overflow-hidden bg-gradient-to-br from-brand-accent/10 to-brand-primary/5 p-4 flex items-center justify-center">
                      <img
                        src={image}
                        alt={safeTitle}
                        className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-110"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = DEFAULT_ACTIVITY_IMAGE;
                        }}
                      />
                    <div className="absolute top-3 left-3">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-brand-white/90 backdrop-blur-sm text-brand-primary shadow-sm border border-brand-accent/20">
                        {safeCategory}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="text-lg font-bold text-brand-dark mb-2 group-hover:text-brand-primary transition-colors">
                      {safeTitle}
                    </h3>

                    <p className="text-sm text-brand-dark/70 mb-3 line-clamp-2 leading-relaxed">
                      {activity?.description || 'No description provided.'}
                    </p>

                    {/* Info Row - Date, Time, Place */}
                    <div className="space-y-2 mb-3 text-xs text-brand-dark/60">
                      <span className="flex items-center gap-1.5">
                        <Calendar size={13} className="text-brand-primary/60" />
                        📅 {safeDate ? formatDate(safeDate) : '—'}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock size={13} className="text-brand-primary/60" />
                        🕒 {safeTime || '—'}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <MapPin size={13} className="text-brand-primary/60" />
                        📍 {safeLocation}
                      </span>
                    </div>

                    {/* Organizer */}
                    <div className="flex items-center gap-1.5 text-xs text-brand-dark/50 mb-3">
                      <User size={12} />
                      <span>Organized by {safeOrganizer}</span>
                    </div>

                    {/* Participant Count */}
                    <div className="flex items-center justify-between text-xs text-brand-dark/60 mb-3">
                      <span className="flex items-center gap-1.5">
                        <Users size={13} className="text-brand-primary/60" />
                        {Array.isArray(activity?.participants) ? activity.participants.length : 0}/{safeVolunteersRequired}
                      </span>
                      <ParticipantAvatars participants={activity?.participantProfiles || []} max={3} />
                    </div>

                    {/* Divider */}
                    <div className="border-t border-brand-accent/20 my-2"></div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 mt-auto">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleJoin(activity.id);
                        }}
                        disabled={activity?.status === 'completed'}
                        className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                          activity?.status === 'completed'
                            ? 'bg-brand-dark/10 text-brand-dark/40 cursor-not-allowed'
                            : joined
                              ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
                              : 'bg-brand-primary text-brand-white hover:bg-brand-primary/90 hover:shadow-lg hover:shadow-brand-primary/20'
                        }`}
                      >
                        {activity?.status === 'completed' ? 'Completed' : joined ? 'Join Activity' : 'Join Activity'}
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          window.location.href = `/activity-chat/${activity.id}`;
                        }}
                        className="rounded-xl border-2 border-brand-accent/30 px-4 py-2.5 text-sm font-semibold text-brand-dark hover:border-brand-primary hover:text-brand-primary hover:bg-brand-accent/10 transition flex items-center gap-1.5"
                      >
                        <MessageCircle size={15} />
                        Activity Chat
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedActivity(activity);
                        }}
                        className="rounded-xl border border-brand-accent/30 px-4 py-2.5 text-sm font-semibold text-brand-dark/80 hover:bg-brand-accent/20 hover:border-brand-primary transition"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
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
            className="fixed bottom-8 right-8 w-14 h-14 bg-brand-primary text-brand-white rounded-full shadow-lg hover:bg-brand-primary/90 flex items-center justify-center z-40"
          >
            <Plus size={24} />
          </motion.button>
        )}
      </div>

      {/* Create Activity Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 bg-brand-dark/50 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-brand-white rounded-2xl shadow-xl p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-brand-dark">Create Activity</h3>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-2 hover:bg-brand-accent/20 rounded-lg transition"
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
                    <span className="text-sm font-medium text-brand-dark">Title</span>
                    <input
                      value={newActivity.title}
                      onChange={(e) => setNewActivity({ ...newActivity, title: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-brand-accent/30 bg-brand-bg px-4 py-2.5 text-sm outline-none focus:border-brand-primary focus:bg-brand-white transition"
                      placeholder="Activity title"
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium text-brand-dark">Location</span>
                    <input
                      value={newActivity.location}
                      onChange={(e) => setNewActivity({ ...newActivity, location: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-brand-accent/30 bg-brand-bg px-4 py-2.5 text-sm outline-none focus:border-brand-primary focus:bg-brand-white transition"
                      placeholder="City, Venue"
                      required
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-sm font-medium text-brand-dark">Description</span>
                  <textarea
                    value={newActivity.description}
                    onChange={(e) => setNewActivity({ ...newActivity, description: e.target.value })}
                    rows={4}
                    className="mt-1 w-full rounded-lg border border-brand-accent/30 bg-brand-bg px-4 py-2.5 text-sm outline-none focus:border-brand-primary focus:bg-brand-white transition"
                    placeholder="Describe the activity..."
                    required
                  />
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-medium text-brand-dark">Date</span>
                    <input
                      type="date"
                      value={newActivity.date}
                      onChange={(e) => setNewActivity({ ...newActivity, date: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-brand-accent/30 bg-brand-bg px-4 py-2.5 text-sm outline-none focus:border-brand-primary focus:bg-brand-white transition"
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium text-brand-dark">Category</span>
                    <select
                      value={newActivity.category}
                      onChange={(e) => setNewActivity({ ...newActivity, category: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-brand-accent/30 bg-brand-bg px-4 py-2.5 text-sm outline-none focus:border-brand-primary focus:bg-brand-white transition"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full bg-brand-primary text-brand-white rounded-lg px-4 py-3 font-semibold hover:bg-brand-primary/90 transition"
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
            <div className="fixed inset-0 z-50 bg-brand-dark/50 backdrop-blur-sm flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-2xl bg-brand-white rounded-2xl shadow-xl overflow-hidden"
              >
                <div className="relative h-56 overflow-hidden bg-gradient-to-br from-brand-accent/10 to-brand-primary/5 p-6 flex items-center justify-center">
                  <img
                    src={selectedActivity.image || ACTIVITY_IMAGES[selectedActivity.category] || DEFAULT_ACTIVITY_IMAGE}
                    alt={selectedActivity.title}
                    className="w-full h-full object-contain"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/60 to-transparent" />
                  <button
                    onClick={() => setSelectedActivity(null)}
                    className="absolute top-4 right-4 p-2 bg-brand-white/90 hover:bg-brand-white rounded-lg transition"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="p-6 space-y-6 max-h-[calc(90vh-14rem)] overflow-y-auto">
                  <div>
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-brand-accent/20 text-brand-primary shadow-sm border border-brand-accent/20">
                      {selectedActivity.category}
                    </span>
                    <h2 className="text-3xl font-bold text-brand-dark mt-3">{selectedActivity.title}</h2>
                    <p className="text-brand-dark/70 mt-3 leading-relaxed">{selectedActivity.description}</p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="bg-brand-accent/20 rounded-xl p-4 border border-brand-accent/30">
                      <div className="text-xs font-semibold text-brand-dark/50 uppercase tracking-wider mb-2">Schedule</div>
                      <div className="flex items-center gap-2 text-brand-dark">
                        <Calendar size={16} />
                        {selectedActivity.date}
                      </div>
                    </div>
                    <div className="bg-brand-accent/20 rounded-xl p-4 border border-brand-accent/30">
                      <div className="text-xs font-semibold text-brand-dark/50 uppercase tracking-wider mb-2">Location</div>
                      <div className="flex items-center gap-2 text-brand-dark">
                        <MapPin size={16} />
                        {selectedActivity.location}
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="bg-brand-accent/20 rounded-xl p-4 border border-brand-accent/30">
                      <div className="text-xs font-semibold text-brand-dark/50 uppercase tracking-wider mb-2">Volunteers</div>
                      <div className="text-xl font-bold text-brand-dark">
                        {selectedActivity.participants?.length || 0} / {selectedActivity.maxParticipants}
                      </div>
                    </div>
                    <div className="bg-brand-accent/20 rounded-xl p-4 border border-brand-accent/30">
                      <div className="text-xs font-semibold text-brand-dark/50 uppercase tracking-wider mb-2">Impact Score</div>
                      <div className="text-xl font-bold text-brand-dark">{selectedActivity.impactScore}</div>
                    </div>
                    <div className="bg-brand-accent/20 rounded-xl p-4 border border-brand-accent/30">
                      <div className="text-xs font-semibold text-brand-dark/50 uppercase tracking-wider mb-2">Difficulty</div>
                      <div className="text-xl font-bold text-brand-dark">{selectedActivity.difficulty}</div>
                    </div>
                  </div>

                  {selectedActivity.participantProfiles?.length > 0 && (
                    <div>
                      <div className="text-sm font-medium text-brand-dark mb-3">Participants</div>
                      <div className="flex flex-wrap gap-2">
                        {selectedActivity.participantProfiles.map((member) => (
                          <div
                            key={member.uid}
                            className="inline-flex items-center gap-2 bg-brand-accent/20 px-3 py-2 rounded-lg border border-brand-accent/30"
                          >
                            <img
                              src={member.avatar}
                              alt={member.name}
                              className="h-6 w-6 rounded-full object-cover"
                              loading="lazy"
                            />
                            <span className="text-xs text-brand-dark">{member.name?.split(' ')[0]}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3 pt-4 border-t border-brand-accent/20">
                    <button
                      onClick={() => handleJoin(selectedActivity.id)}
                      disabled={selectedActivity.participants?.includes(user?.uid)}
                      className={`flex-1 rounded-xl px-6 py-3 font-semibold transition ${
                        selectedActivity.participants?.includes(user?.uid)
                          ? 'bg-green-50 text-green-700 border border-green-200'
                          : 'bg-brand-primary text-brand-white hover:bg-brand-primary/90'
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