import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, MapPin, Search, Plus, Users, X, Sparkles,
  TreePine, Heart, GraduationCap, Droplets, Wrench,
  Dumbbell, Globe, Lightbulb, BookOpen,
  MessageCircle, TrendingUp, User, LogIn, CheckCircle2,
  ArrowRight,
} from 'lucide-react';

import activity1 from '../assets/activity/activity1.png';
import activity2 from '../assets/activity/activity2.png';
import activity3 from '../assets/activity/activity3.png';
import activity4 from '../assets/activity/activity4.png';
import activity5 from '../assets/activity/activity5.png';
const activity6 = activity1;

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES = [
  'Tree Plantation','Blood Donation','Community Clean-up','Teaching Children',
  'Awareness Campaigns','Skill Workshops','Study Groups','Fitness Groups','NGO Programs',
];

const activityImages = [activity1, activity2, activity3, activity4, activity5];

const ACTIVITY_IMAGES = {
  'Tree Plantation': activity1,
  'Blood Donation': activity3,
  'Community Clean-up': activity5,
  'Teaching Children': activity2,
  'Awareness Campaigns': activity5,
  'Skill Workshops': activity2,
  'Study Groups': activity5,
  'Fitness Groups': activity3,
  'NGO Programs': activity2,
};

const CATEGORY_ICONS = {
  'Tree Plantation': <TreePine size={14} />,
  'Blood Donation': <Droplets size={14} />,
  'Community Clean-up': <Heart size={14} />,
  'Teaching Children': <GraduationCap size={14} />,
  'Awareness Campaigns': <Globe size={14} />,
  'Skill Workshops': <Wrench size={14} />,
  'Study Groups': <BookOpen size={14} />,
  'Fitness Groups': <Dumbbell size={14} />,
  'NGO Programs': <Lightbulb size={14} />,
};

const CATEGORY_COLORS = {
  'Tree Plantation':    { bg: 'bg-emerald-50',  text: 'text-emerald-700',  border: 'border-emerald-200' },
  'Blood Donation':     { bg: 'bg-red-50',       text: 'text-red-700',      border: 'border-red-200'     },
  'Community Clean-up': { bg: 'bg-blue-50',      text: 'text-blue-700',     border: 'border-blue-200'    },
  'Teaching Children':  { bg: 'bg-violet-50',    text: 'text-violet-700',   border: 'border-violet-200'  },
  'Awareness Campaigns':{ bg: 'bg-amber-50',     text: 'text-amber-700',    border: 'border-amber-200'   },
  'Skill Workshops':    { bg: 'bg-orange-50',    text: 'text-orange-700',   border: 'border-orange-200'  },
  'Study Groups':       { bg: 'bg-indigo-50',    text: 'text-indigo-700',   border: 'border-indigo-200'  },
  'Fitness Groups':     { bg: 'bg-pink-50',      text: 'text-pink-700',     border: 'border-pink-200'    },
  'NGO Programs':       { bg: 'bg-teal-50',      text: 'text-teal-700',     border: 'border-teal-200'    },
};

const DEFAULT_IMAGE = activityImages[0];

const SORT_OPTIONS = [
  { label: 'Newest first',    value: 'newest'   },
  { label: 'Earliest date',   value: 'earliest' },
  { label: 'Most volunteers', value: 'popular'  },
];

// ─── Fallback data ────────────────────────────────────────────────────────────

const getFallbackActivities = () => {
  const d = (days) => { const x = new Date(); x.setDate(x.getDate() + days); return x.toISOString().split('T')[0]; };
  return [
    { id:'s-1', title:'Tree Plantation Drive',            description:'Plant saplings and grow green cover in your neighbourhood.',                 date:d(2),  time:'9:00 AM',  location:'Bangalore, India',  category:'Tree Plantation',    maxParticipants:25, treesPlanted:30, teachingHours:0, participants:[], participantProfiles:[], status:'upcoming', organizerName:'Green Earth Team',      image:activity1, organizerId:'s-org' },
    { id:'s-2', title:'Blood Donation Camp',              description:'Join the blood donation drive and help save lives in your city.',            date:d(4),  time:'10:00 AM', location:'Pune, India',        category:'Blood Donation',     maxParticipants:30, treesPlanted:0,  teachingHours:0, participants:[], participantProfiles:[], status:'upcoming', organizerName:'Health Volunteers',     image:activity2, organizerId:'s-org' },
    { id:'s-3', title:'Community Clean-up Walk',          description:'Cleanup drive for streets, parks, and community spaces together.',          date:d(6),  time:'7:30 AM',  location:'Hyderabad, India',  category:'Community Clean-up', maxParticipants:40, treesPlanted:0,  teachingHours:0, participants:[], participantProfiles:[], status:'upcoming', organizerName:'Neighbourhood Cleaners',image:activity3, organizerId:'s-org' },
    { id:'s-4', title:'Teaching Children Session',        description:'Interactive learning and mentoring for underprivileged children.',          date:d(8),  time:'5:00 PM',  location:'Chennai, India',    category:'Teaching Children',  maxParticipants:20, treesPlanted:0,  teachingHours:3, participants:[], participantProfiles:[], status:'upcoming', organizerName:'Learn & Grow',          image:activity4, organizerId:'s-org' },
    { id:'s-5', title:'Awareness Campaign: Healthy Living',description:'Educate families with practical health tips and community workshops.',      date:d(10), time:'6:00 PM',  location:'Mumbai, India',     category:'Awareness Campaigns',maxParticipants:35, treesPlanted:0,  teachingHours:2, participants:[], participantProfiles:[], status:'upcoming', organizerName:'Wellness Circle',       image:activity5, organizerId:'s-org' },
    { id:'s-6', title:'Skill Workshop: Community Leadership',description:'Build leadership skills through hands-on group activities and case studies.',date:d(12), time:'11:00 AM', location:'Delhi, India',      category:'Skill Workshops',    maxParticipants:28, treesPlanted:0,  teachingHours:4, participants:[], participantProfiles:[], status:'upcoming', organizerName:'Impact Makers',         image:activity6, organizerId:'s-org' },
  ];
};

const enrich = (list) =>
  list.map((a, i) => ({
    ...a,
    impactScore: (a.treesPlanted || 0) * 3 + (a.teachingHours || 0) * 5,
    difficulty:  a.maxParticipants > 25 ? 'Low' : a.maxParticipants > 12 ? 'Medium' : 'High',
    image:        a.image || ACTIVITY_IMAGES[a.category] || DEFAULT_IMAGE,
    id:           a.id || `s-${i + 1}`,
    participants: Array.isArray(a.participants) ? a.participants : [],
    participantProfiles: Array.isArray(a.participantProfiles) ? a.participantProfiles : [],
    status:       a.status || 'upcoming',
    organizerId:  a.organizerId || 's-org',
  }));

// ─── Sub-components ───────────────────────────────────────────────────────────

const ParticipantAvatars = ({ participants = [], max = 3 }) => {
  if (!participants.length) return null;
  const visible   = participants.slice(0, max);
  const remaining = participants.length - max;
  return (
    <div className="flex items-center -space-x-2">
      {visible.map((p, i) => (
        <img key={p.uid || i} src={p.avatar || `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${p.name||i}`}
          alt={p.name || 'Volunteer'} loading="lazy"
          className="w-7 h-7 rounded-full border-2 border-white object-cover shadow-sm hover:z-10 relative transition-transform hover:scale-110" />
      ))}
      {remaining > 0 && (
        <div className="w-7 h-7 rounded-full border-2 border-white bg-brand-accent/40 flex items-center justify-center text-[10px] font-bold text-brand-dark/70 shadow-sm">
          +{remaining}
        </div>
      )}
    </div>
  );
};

const CategoryBadge = ({ category }) => {
  const c = CATEGORY_COLORS[category] || { bg:'bg-brand-accent/20', text:'text-brand-dark/70', border:'border-brand-accent/30' };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${c.bg} ${c.text} ${c.border}`}>
      {CATEGORY_ICONS[category]}
      {category}
    </span>
  );
};

const DifficultyDot = ({ level }) => {
  const colors = { Low:'bg-emerald-400', Medium:'bg-amber-400', High:'bg-red-400' };
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] text-brand-dark/50 font-medium">
      <span className={`w-2 h-2 rounded-full ${colors[level] || 'bg-gray-300'}`} />
      {level}
    </span>
  );
};

const StatCard = ({ value, label, desc, icon: Icon, delay }) => (
  <motion.div initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ delay, duration:0.4 }}
    className="premium-card p-6 flex flex-col items-center text-center group hover:shadow-lg transition-shadow duration-300">
    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-primary/15 to-brand-primary/5 flex items-center justify-center text-brand-primary mb-4 group-hover:scale-110 transition-transform duration-300 shadow-sm">
      <Icon size={22} />
    </div>
    <div className="text-3xl md:text-4xl font-bold text-brand-dark leading-none tabular-nums">{value}</div>
    <div className="font-semibold text-brand-dark/80 mt-2 text-sm">{label}</div>
    <div className="text-xs text-brand-dark/45 mt-1">{desc}</div>
  </motion.div>
);

// ─── Empty State ──────────────────────────────────────────────────────────────

const EmptyState = ({ onExplore }) => (
  <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.4 }}
    className="flex flex-col items-center justify-center py-24 px-6 text-center">
    <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-brand-primary/10 to-brand-accent/20 flex items-center justify-center mb-6 shadow-inner">
      <Calendar size={40} className="text-brand-primary/50" />
    </div>
    <h3 className="text-2xl font-bold font-serif text-brand-dark mb-2">No activities found</h3>
    <p className="text-brand-dark/55 text-sm max-w-sm leading-relaxed mb-8">
      We couldn't find any activities matching your filters right now. Try clearing your search or explore communities to discover upcoming events.
    </p>
    <button onClick={onExplore}
      className="inline-flex items-center gap-2 px-6 py-3 bg-brand-primary text-white rounded-xl font-semibold text-sm hover:bg-brand-primary/90 hover:shadow-lg hover:shadow-brand-primary/20 transition-all duration-200 group">
      Explore Communities
      <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
    </button>
  </motion.div>
);

// ─── Skeleton loader ──────────────────────────────────────────────────────────

const SkeletonCard = () => (
  <div className="premium-card overflow-hidden animate-pulse">
    <div className="h-48 bg-gradient-to-r from-brand-accent/20 via-brand-accent/30 to-brand-accent/20 bg-[length:200%_100%]" />
    <div className="p-5 space-y-3">
      <div className="h-5 bg-brand-accent/30 rounded-lg w-3/4" />
      <div className="h-3 bg-brand-accent/20 rounded w-full" />
      <div className="h-3 bg-brand-accent/20 rounded w-5/6" />
      <div className="space-y-2 pt-2">
        <div className="h-3 bg-brand-accent/20 rounded w-1/2" />
        <div className="h-3 bg-brand-accent/20 rounded w-2/3" />
      </div>
      <div className="h-10 bg-brand-accent/20 rounded-xl mt-4" />
    </div>
  </div>
);

// ─── Main component ───────────────────────────────────────────────────────────

export default function Activities() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isNGO, isLeader } = useAuth();

  const [activities, setActivities]       = useState([]);
  const [loading, setLoading]             = useState(true);
  const [search, setSearch]               = useState('');
  const [category, setCategory]           = useState('');
  const [locationQ, setLocationQ]         = useState('');
  const [sort, setSort]                   = useState('newest');
  const [pendingId, setPendingId]         = useState(null); // per-card loading
  const [selectedActivity, setSelected]   = useState(null);
  const [showCreate, setShowCreate]       = useState(false);
  const [newActivity, setNewActivity]     = useState({
    title:'', description:'', date:'', location:'',
    category:'Tree Plantation', maxParticipants:20, treesPlanted:0, teachingHours:0,
  });
  const [formError, setFormError]         = useState(null);
  const [formSuccess, setFormSuccess]     = useState(null);

  const loadActivities = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.activities.list({
        ...(category   && { category }),
        ...(search     && { search }),
        ...(locationQ  && { location: locationQ }),
      });
      const src = Array.isArray(data) && data.length ? data : getFallbackActivities();
      setActivities(enrich(src));
    } catch {
      setActivities(enrich(getFallbackActivities()));
    } finally {
      setLoading(false);
    }
  }, [category, search, locationQ]);

  useEffect(() => { loadActivities(); }, [loadActivities]);

  const sorted = [...activities].sort((a, b) => {
    if (sort === 'earliest') return new Date(a.date) - new Date(b.date);
    if (sort === 'popular')  return (b.participants?.length || 0) - (a.participants?.length || 0);
    return new Date(b.date) - new Date(a.date);
  });

  const totalVolunteers = activities.reduce((s, a) => s + (a.participants?.length || 0), 0);
  const fmtDate = (ds) => ds ? new Date(ds).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' }) : '—';

  // ── Join / Leave ──────────────────────────────────────────────────────────
  const handleJoinLeave = async (activity) => {
    if (!isAuthenticated) { alert('Please login to join activities!'); return; }
    if (pendingId) return; // prevent concurrent clicks
    const joined = Array.isArray(activity.participants) && activity.participants.includes(user?.uid);
    setPendingId(activity.id);
    try {
      if (joined) {
        await api.activities.leave(activity.id);
      } else {
        await api.activities.join(activity.id);
      }
      await loadActivities();
      // refresh modal if open
      if (selectedActivity?.id === activity.id) {
        try { const fresh = await api.activities.get(activity.id); setSelected(enrich([fresh])[0]); } catch {}
      }
    } catch (err) {
      alert(err?.message || (joined ? 'Failed to leave activity' : 'Failed to join activity'));
    } finally {
      setPendingId(null);
    }
  };

  const handleComplete = async (id) => {
    try {
      await api.activities.complete(id);
      await loadActivities();
      setSelected(null);
      alert('Activity completed and volunteer records updated.');
    } catch (err) {
      alert(err?.message || 'Failed to complete activity');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError(null); setFormSuccess(null);
    if (!newActivity.title || !newActivity.description || !newActivity.date || !newActivity.location) {
      setFormError('Please fill out all required fields.'); return;
    }
    try {
      await api.activities.create(newActivity);
      setFormSuccess('Activity created successfully!');
      setNewActivity({ title:'', description:'', date:'', location:'', category:'Tree Plantation', maxParticipants:20, treesPlanted:0, teachingHours:0 });
      await loadActivities();
      setTimeout(() => { setShowCreate(false); setFormSuccess(null); }, 1400);
    } catch (err) {
      setFormError(err?.message || 'Failed to create activity');
    }
  };

  const stats = [
    { value: totalVolunteers, label:'Active Volunteers', desc:'Making a difference',   icon: Users,     delay:0    },
    { value: activities.length, label:'Activities',       desc:'Available opportunities', icon: Sparkles,  delay:0.08 },
    { value: activities.filter(a => a.status === 'upcoming').length, label:'Upcoming Events', desc:'Join them today', icon: Calendar, delay:0.16 },
    { value: Math.floor(activities.reduce((s,a) => s + (a.impactScore||0), 0)), label:'Impact Points', desc:'Total social impact', icon: TrendingUp, delay:0.24 },
  ];

  return (
    <div className="relative overflow-x-hidden bg-gradient-to-b from-[#FAF7F2] via-[#FFFDF9] to-[#FAF7F2]">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">

    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-7"
    >
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F5ECE3] border border-[#E7D7C8] text-[#6B5B4A] shadow-sm">
        <Sparkles size={16} className="text-[#C96A28]" />
        <span className="text-sm font-semibold">
          Impact-driven activities, built for real-world volunteering
        </span>
      </div>

      <h4 className="text-xl font-medium text-[#6B5B4A]">
        Hello,{" "}
        <span className="font-semibold text-[#2D2A26]">
          {isAuthenticated ? user?.name : "Volunteer"}
        </span>{" "}
        👋
      </h4>

      <h1 className="font-serif text-[#2D2A26] font-bold leading-tight text-5xl lg:text-7xl">
        Find your next,
        <br />
        <span className="italic text-[#C96A28]">hands-on</span>,
        <br />
        make a local impact
      </h1>

      <p className="max-w-xl text-lg leading-8 text-[#6B5B4A]">
        Explore activities by category, reserve your spot, track volunteer progress, and collaborate with passionate changemakers to create meaningful social impact together.
      </p>

      <div className="flex flex-wrap gap-4 pt-2">

        <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white border border-[#E8DCCF] shadow-sm hover:shadow-md transition">
          <Users size={18} className="text-[#C96A28]" />
          <div>
            <p className="text-xl font-bold text-[#2D2A26]">
              {totalVolunteers}+
            </p>
            <p className="text-sm text-[#6B5B4A]">
              Volunteers
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white border border-[#E8DCCF] shadow-sm hover:shadow-md transition">
          <Calendar size={18} className="text-[#C96A28]" />
          <div>
            <p className="text-xl font-bold text-[#2D2A26]">
              {activities.length}
            </p>
            <p className="text-sm text-[#6B5B4A]">
              Activities
            </p>
          </div>
        </div>

      </div>

      <div className="flex flex-wrap gap-4 pt-3">

        <button
          onClick={() =>
            document
              .getElementById("act-search")
              ?.scrollIntoView({
                behavior: "smooth",
                block: "center",
              })
          }
          className="flex items-center gap-2 rounded-xl bg-[#C96A28] px-6 py-3 text-white font-semibold shadow-lg hover:bg-[#B75D20] transition-all duration-300"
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
            if (!isNGO && !isLeader) {
              alert('Only NGO accounts and Community Leaders can create activities.');
              return;
            }
            setShowCreate(true);
          }}
          className="flex items-center gap-2 rounded-xl border border-[#C96A28] bg-white px-6 py-3 text-[#C96A28] font-semibold hover:bg-[#FFF4EB] transition-all duration-300"
        >
          <Plus size={18} />
          Create Activity
        </button>

      </div>

    </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.65, delay: 0.08 }} className="relative">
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

      <section className="bg-brand-accent/30 py-12 border-y border-brand-accent/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold font-serif text-brand-dark">Activity Impact Overview</h2>
            <p className="text-brand-dark/60 mt-2">Our growing network of volunteers and changemakers.</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4 }} className="premium-card p-6 flex flex-col items-center text-center relative overflow-hidden group">
              <div className="p-3 bg-brand-accent/40 rounded-xl text-brand-primary mb-4 group-hover:scale-110 transition-transform">
                <Users size={24} />
              </div>
              <h3 className="text-3xl md:text-4xl font-bold text-brand-dark font-sans leading-none">{totalVolunteers}</h3>
              <span className="font-semibold text-brand-dark/80 mt-2 text-sm md:text-base">Active Volunteers</span>
              <span className="text-xs text-brand-dark/50 mt-1">Making a difference</span>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4 }} className="premium-card p-6 flex flex-col items-center text-center relative overflow-hidden group">
              <div className="p-3 bg-brand-accent/40 rounded-xl text-brand-primary mb-4 group-hover:scale-110 transition-transform">
                <Sparkles size={24} />
              </div>
              <h3 className="text-3xl md:text-4xl font-bold text-brand-dark font-sans leading-none">{activities.length}</h3>
              <span className="font-semibold text-brand-dark/80 mt-2 text-sm md:text-base">Activities</span>
              <span className="text-xs text-brand-dark/50 mt-1">Available opportunities</span>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4 }} className="premium-card p-6 flex flex-col items-center text-center relative overflow-hidden group">
              <div className="p-3 bg-brand-accent/40 rounded-xl text-brand-primary mb-4 group-hover:scale-110 transition-transform">
                <Calendar size={24} />
              </div>
              <h3 className="text-3xl md:text-4xl font-bold text-brand-dark font-sans leading-none">{activities.filter(a => a.status === 'upcoming').length}</h3>
              <span className="font-semibold text-brand-dark/80 mt-2 text-sm md:text-base">Upcoming Events</span>
              <span className="text-xs text-brand-dark/50 mt-1">Join them today</span>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4 }} className="premium-card p-6 flex flex-col items-center text-center relative overflow-hidden group">
              <div className="p-3 bg-brand-accent/40 rounded-xl text-brand-primary mb-4 group-hover:scale-110 transition-transform">
                <TrendingUp size={24} />
              </div>
              <h3 className="text-3xl md:text-4xl font-bold text-brand-dark font-sans leading-none">{Math.floor(activities.reduce((s,a) => s + (a.impactScore||0), 0))}</h3>
              <span className="font-semibold text-brand-dark/80 mt-2 text-sm md:text-base">Impact Points</span>
              <span className="text-xs text-brand-dark/50 mt-1">Total social impact</span>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="premium-card p-6 mb-8">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2 relative">

              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-dark/40" />
              <input
                id="act-search"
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
              {CATEGORIES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={locationQ}
              onChange={(e) => setLocationQ(e.target.value)}
              placeholder="Location"
              className="rounded-xl border border-brand-accent/30 bg-brand-bg px-4 py-3 text-sm outline-none focus:border-brand-primary focus:bg-brand-white transition text-brand-dark"
            />

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border border-brand-accent/30 bg-brand-bg px-4 py-3 text-sm outline-none focus:border-brand-primary focus:bg-brand-white transition text-brand-dark"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : sorted.length === 0 ? (
          <EmptyState onExplore={() => navigate('/communities')} />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sorted.slice(0, 6).map((activity, idx) => {
              const joined    = Array.isArray(activity.participants) && activity.participants.includes(user?.uid);
              const isPending = pendingId === activity.id;
              const completed = activity.status === 'completed';
              const image     = ACTIVITY_IMAGES[activity.category] || activityImages[idx % activityImages.length];
              const organizer = activity.organizerName || (typeof activity.organizer === 'string' ? activity.organizer : activity.organizer?.name) || 'Community Lead';

              return (
                <motion.div key={activity.id} initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay: idx * 0.04 }}
                  whileHover={{ y:-5, transition:{ duration:0.18 } }}
                  className="premium-card overflow-hidden flex flex-col group hover:shadow-xl hover:shadow-brand-primary/8 transition-all duration-300">

                  {/* Image header */}
                  <div className="relative h-44 overflow-hidden bg-gradient-to-br from-brand-accent/10 to-brand-primary/5 flex items-center justify-center p-4">
                    <img src={image} alt={activity.title} loading="lazy"
                      className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                      onError={e => { e.currentTarget.onerror=null; e.currentTarget.src=DEFAULT_IMAGE; }} />
                    <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
                      <CategoryBadge category={activity.category} />
                      {completed && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-gray-100 text-gray-500 border border-gray-200">
                          <CheckCircle2 size={11} /> Done
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="text-base font-bold text-brand-dark mb-1.5 group-hover:text-brand-primary transition-colors line-clamp-2">
                      {activity.title}
                    </h3>
                    <p className="text-xs text-brand-dark/60 mb-3 line-clamp-2 leading-relaxed">{activity.description}</p>

                    <div className="space-y-1.5 mb-3 text-xs text-brand-dark/55">
                      <span className="flex items-center gap-2"><Calendar size={12} className="text-brand-primary/50 flex-shrink-0" />{fmtDate(activity.date)}{activity.time ? ` · ${activity.time}` : ''}</span>
                      <span className="flex items-center gap-2"><MapPin size={12} className="text-brand-primary/50 flex-shrink-0" />{activity.location}</span>
                      <span className="flex items-center gap-2"><User size={12} className="text-brand-primary/50 flex-shrink-0" />By {organizer}</span>
                    </div>

                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-1.5 text-xs text-brand-dark/55">
                        <Users size={12} className="text-brand-primary/50" />
                        <span className="font-medium">{activity.participants.length}</span>
                        <span className="text-brand-dark/35">/ {activity.maxParticipants}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DifficultyDot level={activity.difficulty} />
                        <ParticipantAvatars participants={activity.participantProfiles} max={3} />
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full bg-brand-accent/20 rounded-full h-1.5 mb-4">
                      <div className="h-1.5 rounded-full bg-brand-primary/60 transition-all duration-500"
                        style={{ width: `${Math.min(100, (activity.participants.length / (activity.maxParticipants || 1)) * 100)}%` }} />
                    </div>

                    <div className="border-t border-brand-accent/20 pt-3 mt-auto flex gap-2">
                      {/* Join / Leave */}
                      <button
                        onClick={() => handleJoinLeave(activity)}
                        disabled={completed || isPending}
                        className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-1.5
                          ${completed
                            ? 'bg-brand-dark/8 text-brand-dark/35 cursor-not-allowed'
                            : isPending
                              ? 'opacity-60 cursor-wait bg-brand-accent/30 text-brand-dark/60'
                              : joined
                                ? 'bg-brand-primary text-white shadow-lg hover:bg-[#B75D20]'
                                : 'bg-brand-primary text-white shadow-lg hover:bg-[#B75D20]'
                          }`}
                      >
                        {completed ? (
                          <><CheckCircle2 size={14} /> Completed</>
                        ) : isPending ? (
                          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        ) : joined ? (
                          <><LogIn size={14} className="rotate-180" /> Leave Activity</>
                        ) : (
                          <><LogIn size={14} /> Join Activity</>
                        )}
                      </button>

                      {/* Chat */}
                      <button onClick={() => navigate(`/activity-chat/${activity.id}`)}
                        className="rounded-xl border border-brand-accent/30 px-3 py-2.5 text-xs font-semibold text-brand-dark/70 hover:border-brand-primary hover:text-brand-primary hover:bg-brand-accent/10 transition-all flex items-center gap-1">
                        <MessageCircle size={14} />
                      </button>

                      {/* Details */}
                      <button onClick={() => setSelected(activity)}
                        className="rounded-xl border border-brand-accent/30 px-3 py-2.5 text-xs font-semibold text-brand-dark/70 hover:border-brand-primary hover:text-brand-primary hover:bg-brand-accent/10 transition-all">
                        Details
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* FAB */}
        {isAuthenticated && (isNGO || isLeader) && (
          <motion.button initial={{ scale:0 }} animate={{ scale:1 }} whileHover={{ scale:1.08 }} whileTap={{ scale:0.93 }}
            onClick={() => setShowCreate(true)}
            className="fixed bottom-8 right-8 w-14 h-14 bg-brand-primary text-white rounded-full shadow-xl hover:bg-brand-primary/90 flex items-center justify-center z-40">
            <Plus size={22} />
          </motion.button>
        )}
      </div>

      {/* ── CREATE MODAL ─────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showCreate && (
          <div className="fixed inset-0 z-50 bg-brand-dark/50 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div initial={{ opacity:0, scale:0.95 }} animate={{ opacity:1, scale:1 }} exit={{ opacity:0, scale:0.95 }}
              className="w-full max-w-lg bg-white rounded-2xl shadow-2xl p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-xl font-bold text-brand-dark">Create Activity</h3>
                <button onClick={() => setShowCreate(false)} className="p-2 hover:bg-brand-accent/20 rounded-lg transition"><X size={18} /></button>
              </div>
              {formError   && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{formError}</div>}
              {formSuccess && <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">{formSuccess}</div>}
              <form onSubmit={handleCreate} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block"><span className="text-sm font-medium text-brand-dark">Title</span>
                    <input value={newActivity.title} onChange={e => setNewActivity({...newActivity, title:e.target.value})} required
                      className="mt-1 w-full rounded-lg border border-brand-accent/30 bg-brand-bg px-4 py-2.5 text-sm outline-none focus:border-brand-primary transition" placeholder="Activity title" /></label>
                  <label className="block"><span className="text-sm font-medium text-brand-dark">Location</span>
                    <input value={newActivity.location} onChange={e => setNewActivity({...newActivity, location:e.target.value})} required
                      className="mt-1 w-full rounded-lg border border-brand-accent/30 bg-brand-bg px-4 py-2.5 text-sm outline-none focus:border-brand-primary transition" placeholder="City, Venue" /></label>
                </div>
                <label className="block"><span className="text-sm font-medium text-brand-dark">Description</span>
                  <textarea value={newActivity.description} onChange={e => setNewActivity({...newActivity, description:e.target.value})} required rows={3}
                    className="mt-1 w-full rounded-lg border border-brand-accent/30 bg-brand-bg px-4 py-2.5 text-sm outline-none focus:border-brand-primary transition" placeholder="Describe the activity…" /></label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block"><span className="text-sm font-medium text-brand-dark">Date</span>
                    <input type="date" value={newActivity.date} onChange={e => setNewActivity({...newActivity, date:e.target.value})} required
                      className="mt-1 w-full rounded-lg border border-brand-accent/30 bg-brand-bg px-4 py-2.5 text-sm outline-none focus:border-brand-primary transition" /></label>
                  <label className="block"><span className="text-sm font-medium text-brand-dark">Category</span>
                    <select value={newActivity.category} onChange={e => setNewActivity({...newActivity, category:e.target.value})}
                      className="mt-1 w-full rounded-lg border border-brand-accent/30 bg-brand-bg px-4 py-2.5 text-sm outline-none focus:border-brand-primary transition">
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select></label>
                </div>
                <button type="submit" className="w-full bg-brand-primary text-white rounded-xl py-3 font-semibold hover:bg-brand-primary/90 transition">
                  Create Activity
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── DETAIL MODAL ─────────────────────────────────────────────────── */}
      <AnimatePresence>
        {selectedActivity && (
          <div className="fixed inset-0 z-50 bg-brand-dark/50 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div initial={{ opacity:0, scale:0.95 }} animate={{ opacity:1, scale:1 }} exit={{ opacity:0, scale:0.95 }}
              className="w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden">
              <div className="relative h-52 bg-gradient-to-br from-brand-accent/10 to-brand-primary/5 flex items-center justify-center p-6">
                <img src={selectedActivity.image || DEFAULT_IMAGE} alt={selectedActivity.title}
                  className="w-full h-full object-contain" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/50 to-transparent" />
                <button onClick={() => setSelected(null)}
                  className="absolute top-3 right-3 p-2 bg-white/90 hover:bg-white rounded-xl shadow transition"><X size={18} /></button>
              </div>
              <div className="p-5 space-y-4 max-h-[55vh] overflow-y-auto">
                <CategoryBadge category={selectedActivity.category} />
                <h2 className="text-2xl font-bold font-serif text-brand-dark">{selectedActivity.title}</h2>
                <p className="text-brand-dark/65 text-sm leading-relaxed">{selectedActivity.description}</p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-brand-accent/15 rounded-xl p-3 border border-brand-accent/25">
                    <div className="text-[10px] uppercase tracking-wider text-brand-dark/45 font-semibold mb-1">Schedule</div>
                    <div className="flex items-center gap-1.5 text-brand-dark font-medium"><Calendar size={14} />{fmtDate(selectedActivity.date)}</div>
                  </div>
                  <div className="bg-brand-accent/15 rounded-xl p-3 border border-brand-accent/25">
                    <div className="text-[10px] uppercase tracking-wider text-brand-dark/45 font-semibold mb-1">Location</div>
                    <div className="flex items-center gap-1.5 text-brand-dark font-medium"><MapPin size={14} />{selectedActivity.location}</div>
                  </div>
                  <div className="bg-brand-accent/15 rounded-xl p-3 border border-brand-accent/25">
                    <div className="text-[10px] uppercase tracking-wider text-brand-dark/45 font-semibold mb-1">Volunteers</div>
                    <div className="font-bold text-brand-dark">{selectedActivity.participants?.length || 0} / {selectedActivity.maxParticipants}</div>
                  </div>
                  <div className="bg-brand-accent/15 rounded-xl p-3 border border-brand-accent/25">
                    <div className="text-[10px] uppercase tracking-wider text-brand-dark/45 font-semibold mb-1">Impact Score</div>
                    <div className="font-bold text-brand-dark">{selectedActivity.impactScore} pts</div>
                  </div>
                </div>
                <div className="flex gap-3 pt-2 border-t border-brand-accent/20">
                  {selectedActivity.status !== 'completed' && (
                    <button onClick={() => handleJoinLeave(selectedActivity)} disabled={!!pendingId}
                      className={`flex-1 rounded-xl py-3 font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2
                        ${selectedActivity.participants?.includes(user?.uid)
                          ? 'bg-brand-primary text-white shadow-lg hover:bg-[#B75D20]'
                          : 'bg-brand-primary text-white shadow-lg hover:bg-[#B75D20]'}`}>
                      {selectedActivity.participants?.includes(user?.uid) ? 'Leave Activity' : 'Join Activity'}
                    </button>
                  )}
                  {(selectedActivity.organizerId === user?.uid || isNGO) && selectedActivity.status !== 'completed' && (
                    <button onClick={() => handleComplete(selectedActivity.id)}
                      className="rounded-xl bg-green-600 px-5 py-3 text-white font-semibold text-sm hover:bg-green-700 transition">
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
