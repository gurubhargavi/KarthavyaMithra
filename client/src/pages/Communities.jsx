import React, { useEffect, useMemo, useState } from 'react';
import CommunityGrid from '../components/CommunityGrid';

import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Search,
  Plus,
  X,
  MapPin,
  Calendar,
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
  MessageCircle,
  Star,
  Mail,
} from 'lucide-react';

import community1 from '../assets/community/community1.png';
import community2 from '../assets/community/community2.png';
import community3 from '../assets/community/community3.png';
import community4 from '../assets/community/community4.png';
import community5 from '../assets/community/community5.png';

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

const CATEGORY_ICONS = {
  Education: <BookOpen size={16} />,
  Environment: <Leaf size={16} />,
  Health: <Heart size={16} />,
  Sports: <Zap size={16} />,
  Technology: <Globe size={16} />,
  'Women Empowerment': <Smile size={16} />,
  'Rural Development': <Briefcase size={16} />,
  Entrepreneurship: <Shield size={16} />,
};

const communityImages = [community1, community2, community3, community4, community5];

const getInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] || '';
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] || '' : '';
  return (first + last).toUpperCase() || '?';
};

const Avatar = ({ name, avatar, size = 34, ring = true }) => {
  const initials = getInitials(name);
  const style = {
    width: size,
    height: size,
  };

  if (avatar) {
    return (
      <img
        src={avatar}
        alt={name || 'Avatar'}
        style={style}
        className={`rounded-full object-cover ${ring ? 'ring-2 ring-white/70' : ''} shadow-sm bg-brand-accent/20`}
        loading="lazy"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />
    );
  }

  return (
    <div
      style={style}
      className={`rounded-full bg-brand-accent/30 text-brand-dark/70 ${ring ? 'ring-2 ring-white/70' : ''} shadow-sm flex items-center justify-center font-bold text-[12px] select-none`}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
};

const MemberAvatars = ({ members = [], max = 5 }) => {
  const safeMembers = Array.isArray(members) ? members : [];
  if (!safeMembers.length) return null;
  const visible = safeMembers.slice(0, max);
  const remaining = safeMembers.length - visible.length;

  return (
    <div className="flex items-center -space-x-2">
      {visible.map((m, i) => (
        <div key={m.uid || m.id || i} className="relative group">
          <Avatar name={m.name || m.username || 'Member'} avatar={m.avatar} size={28} />
        </div>
      ))}
      {remaining > 0 && (
        <div className="w-7 h-7 rounded-full border-2 border-white bg-brand-accent/30 flex items-center justify-center text-[9px] font-bold text-brand-dark/60 shadow-sm">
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

      if (!Array.isArray(data) || data.length === 0) {
        const sample = [
          {
            id: 'sample-1',
            name: 'Eco Warriors Collective',
            category: 'Environment',
            description: 'Community-led cleanups and tree drives to keep neighborhoods thriving.',
            members: [
              { name: 'Aarav', avatar: null },
              { name: 'Ishita', avatar: null },
              { name: 'Vihaan', avatar: null },
              { name: 'Meera', avatar: null },
              { name: 'Rohan', avatar: null },
            ],
            location: 'Bangalore, India',
            leader: { name: 'Sneha', avatar: null },
            createdAt: new Date().toISOString().split('T')[0],
            image: communityImages[0],
          },
          {
            id: 'sample-2',
            name: 'Education for All Circles',
            category: 'Education',
            description: 'Tutoring groups that turn learning into a habit—together, weekly.',
            members: [
              { name: 'Karan', avatar: null },
              { name: 'Riya', avatar: null },
              { name: 'Dev', avatar: null },
              { name: 'Ananya', avatar: null },
            ],
            location: 'Pune, India',
            leader: { name: 'Rahul', avatar: null },
            createdAt: new Date().toISOString().split('T')[0],
            image: communityImages[1],
          },
          {
            id: 'sample-3',
            name: 'Health & Wellness Volunteers',
            category: 'Health',
            description:
              'Health camps, awareness drives, and support sessions for local communities.',
            members: [
              { name: 'Neha', avatar: null },
              { name: 'Arjun', avatar: null },
              { name: 'Tara', avatar: null },
            ],
            location: 'Hyderabad, India',
            leader: { name: 'Priya', avatar: null },
            createdAt: new Date().toISOString().split('T')[0],
            image: communityImages[2],
          },
          {
            id: 'sample-4',
            name: 'Youth Sports Fellowship',
            category: 'Sports',
            description: 'Inclusive sports meetups that build teamwork and confidence through play.',
            members: [
              { name: 'Kunal', avatar: null },
              { name: 'Sara', avatar: null },
              { name: 'Eshan', avatar: null },
              { name: 'Zoya', avatar: null },
              { name: 'Kabir', avatar: null },
            ],
            location: 'Delhi, India',
            leader: { name: 'Rizwan', avatar: null },
            createdAt: new Date().toISOString().split('T')[0],
            image: communityImages[3],
          },
          {
            id: 'sample-5',
            name: 'Women Empowerment Network',
            category: 'Women Empowerment',
            description:
              'Mentorship and skill-building circles supporting women empowerment and leadership.',
            members: [
              { name: 'Lakshmi', avatar: null },
              { name: 'Shreya', avatar: null },
              { name: 'Nandini', avatar: null },
              { name: 'Anita', avatar: null },
            ],
            location: 'Chennai, India',
            leader: { name: 'Sujatha', avatar: null },
            createdAt: new Date().toISOString().split('T')[0],
            image: communityImages[4],
          },
        ];

        const enrichedSample = sample.map((community, idx) => ({
          ...community,
          rating: 4 + (idx % 2),
          activitiesCount: 8 + idx * 2,
          isNew: idx === 0,
          isTrending: community.members?.length >= 3,
        }));

        setCommunities(enrichedSample);
        return;
      }

      const enriched = data.map((community, index) => ({
        ...community,
        rating: Math.floor(Math.random() * 5) + 3,
        activitiesCount: Math.floor(Math.random() * 15) + 1,
        isNew: Math.random() > 0.7,
        isTrending: (community.members?.length || 0) >= 3,
        image: community.image || communityImages[index % communityImages.length],
        location: community.location || 'Bangalore, India',
        createdAt: community.createdAt || new Date().toISOString().split('T')[0],
      }));

      setCommunities(enriched);
    } catch (err) {
      console.error('Failed to load communities:', err);
      setCommunities([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCommunities();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, search]);

  const getSortedCommunities = () => {
    const copy = [...communities];
    if (sortBy === 'trending') {
      return copy
        .filter((c) => c.isTrending)
        .sort((a, b) => (b.members?.length || 0) - (a.members?.length || 0));
    }
    if (sortBy === 'new') {
      return copy.filter((c) => c.isNew);
    }
    return copy.sort((a, b) => b.rating - a.rating);
  };

  const sortedCommunities = getSortedCommunities();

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

  const totalMembers = communities.reduce((sum, comm) => sum + (comm.members?.length || 0), 0);

  const statistics = [
    { value: totalMembers, label: 'Total Members', desc: 'Across all communities', icon: Users },
    { value: communities.length, label: 'Communities', desc: 'Active and growing', icon: Sparkles },
    { value: Math.floor(communities.length * 2.5), label: 'Activities', desc: 'Organized this month', icon: Calendar },
    { value: Math.floor(totalMembers * 0.3), label: 'Active Today', desc: 'Community builders', icon: TrendingUp },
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
            <span>Premium NGO-style communities, built for real-world impact</span>
          </div>

          <h4 className="text-lg md:text-xl font-medium text-brand-dark/80">
            Hello, {isAuthenticated ? user?.name : 'Community Builder'} 👋
          </h4>

          <h1 className="text-4xl md:text-6xl font-bold font-serif leading-[1.06] text-brand-dark">
            Grow together,
            <br />
            <span className="text-brand-primary italic">serve locally</span>,
            <br />
            build impact
          </h1>

          <p className="text-base md:text-lg text-brand-dark/70 font-normal leading-relaxed max-w-xl">
            Discover communities by name and category—join, chat, and create meaningful change with trusted local leaders.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-accent/20 border border-brand-accent/30 backdrop-blur">
              <Users size={16} className="text-brand-primary" />
              <span className="text-sm font-semibold text-brand-dark">{totalMembers}+ Members</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-accent/20 border border-brand-accent/30 backdrop-blur">
              <Calendar size={16} className="text-brand-primary" />
              <span className="text-sm font-semibold text-brand-dark">{communities.length} Communities</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => {
                const el = document.getElementById('communities-search');
                el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
              className="px-6 py-3 font-semibold bg-brand-primary text-brand-white rounded-xl hover:bg-brand-primary/90 hover:shadow-lg hover:shadow-brand-primary/10 transition-all duration-200 flex items-center gap-2 group"
              aria-label="Search communities"
            >
              <Search size={18} />
              Search Communities
            </button>

            <button
              onClick={() => {
                if (!isAuthenticated) {
                  alert('Please login to create communities!');
                  return;
                }
                setShowCreateModal(true);
              }}
              className="px-6 py-3 font-semibold border border-brand-secondary/40 text-brand-secondary rounded-xl hover:bg-brand-accent/20 transition-all duration-200 flex items-center gap-2"
              aria-label="Create community"
            >
              <Plus size={18} />
              Create Community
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
                src={communityImages[0]}
                alt="Community illustration"
                className="w-full h-full object-cover aspect-[4/5] scale-105 hover:scale-110 transition-transform duration-500"
                loading="lazy"
              />
            </div>
            <div className="rounded-[2.2rem] overflow-hidden border-4 border-brand-white bg-gradient-to-br from-brand-accent/20 to-brand-primary/10 shadow-xl mt-8">
              <img
                src={communityImages[1]}
                alt="Community illustration"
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
            <h2 className="text-3xl md:text-4xl font-bold font-serif text-brand-dark">Community Impact Stats</h2>
            <p className="text-brand-dark/60 mt-2">Our growing network of changemakers and community builders.</p>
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
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2 relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-dark/40" />
              <input
                id="communities-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search communities..."
                className="w-full rounded-xl border border-brand-accent/30 bg-brand-bg pl-10 pr-4 py-3 text-sm outline-none focus:border-brand-primary focus:bg-brand-white transition"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-brand-accent/30 bg-brand-bg px-4 py-3 text-sm outline-none focus:border-brand-primary focus:bg-brand-white transition text-brand-dark"
            >
              <option value="">All Categories</option>
              {COMMUNITY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-brand-accent/30 bg-brand-bg px-4 py-3 text-sm outline-none focus:border-brand-primary focus:bg-brand-white transition text-brand-dark"
            >
              <option value="trending">Trending</option>
              <option value="new">Newest</option>
              <option value="top">Top Rated</option>
            </select>
          </div>
        </div>

        {/* Communities Grid */}
        <CommunityGrid
          loading={loading}
          communities={sortedCommunities}
          isAuthenticated={isAuthenticated}
          user={user}
          onJoin={(id, isJoined) => handleJoinLeave(id, isJoined)}
          onChat={(id) => {
            window.location.href = `/community-chat/${id}`;
          }}
          onCreateCommunity={() => setShowCreateModal(true)}
        />

        {/* Featured Communities (custom 6-card grid) */}
        <div className="mt-10">
          <div className="text-center max-w-2xl mx-auto mb-6">
            <h2 className="text-2xl md:text-3xl font-bold font-serif text-brand-dark">Explore Featured Communities</h2>
            <p className="text-brand-dark/60 mt-2">Join a community and turn ideas into action.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {(
              [
                {
                  id: 'green-earth-club',
                  name: 'Green Earth Club',
                  category: 'Environment',
                  membersCount: 128,
                  location: 'Bangalore, India',
                  description: 'Neighborhood cleanups, compost drives, and tree-care missions.',
                  image: community1,
                },
                {
                  id: 'youth-teaching-network',
                  name: 'Youth Teaching Network',
                  category: 'Education',
                  membersCount: 96,
                  location: 'Pune, India',
                  description: 'Peer tutoring and learning circles for students every week.',
                  image: community2,
                },
                {
                  id: 'blood-donation-heroes',
                  name: 'Blood Donation Heroes',
                  category: 'Health',
                  membersCount: 172,
                  location: 'Hyderabad, India',
                  description: 'Organize blood camps and awareness drives for lifesaving impact.',
                  image: community3,
                },
                {
                  id: 'women-empowerment-circle',
                  name: 'Women Empowerment Circle',
                  category: 'Women Empowerment',
                  membersCount: 140,
                  location: 'Chennai, India',
                  description: 'Mentorship and skill-building sessions supporting growth and leadership.',
                  image: community4,
                },
                {
                  id: 'animal-welfare-team',
                  name: 'Animal Welfare Team',
                  category: 'Health',
                  membersCount: 115,
                  location: 'Mumbai, India',
                  description: 'Community-led animal care, support drives, and adoption support.',
                  image: community5,
                },
                {
                  id: 'rural-development-forum',
                  name: 'Rural Development Forum',
                  category: 'Rural Development',
                  membersCount: 82,
                  location: 'Nagpur, India',
                  description: 'Local initiatives that improve livelihoods and strengthen rural communities.',
                  image: community1,
                },
              ]
            ).map((c) => {
              const joined = c.membersCount > 0 && false;
              return (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -8, transition: { duration: 0.25, ease: 'easeOut' } }}
                  className="premium-card overflow-hidden rounded-2xl bg-brand-white shadow-md hover:shadow-xl border border-brand-accent/20 transition-all duration-300 group flex flex-col"
                >
                  {/* Top content */}
                  <div className="p-5 flex flex-col flex-1">
                    <div>
                      <h3 className="text-lg font-bold font-serif text-brand-dark group-hover:text-brand-primary transition-colors leading-tight">
                        {c.name}
                      </h3>
                      <div className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest bg-brand-accent/15 border border-brand-accent/25 text-brand-primary">
                        {CATEGORY_ICONS[c.category]}
                        {c.category}
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-brand-dark/60">
                      <div className="flex items-center gap-2 bg-brand-accent/20 px-2.5 py-1 rounded-md">
                        <Users size={11} className="text-brand-primary/60" />
                        <span>{c.membersCount} Members</span>
                      </div>
                      <div className="flex items-center gap-2 bg-brand-accent/20 px-2.5 py-1 rounded-md">
                        <MapPin size={11} className="text-brand-primary/60" />
                        <span className="truncate">{c.location}</span>
                      </div>
                    </div>

                    <p className="text-sm text-brand-dark/70 leading-relaxed line-clamp-2 mt-3">
                      {c.description}
                    </p>

                    {/* Actions */}
                    <div className="mt-auto pt-4 border-t border-brand-accent/30 flex gap-2.5">
                      <button
                        onClick={() => {
                          window.location.href = `/community-chat/${c.id}`;
                        }}
                        className="flex-1 rounded-xl border-2 border-brand-accent/30 px-3 py-2.5 text-sm font-semibold text-brand-dark/80 hover:border-brand-primary hover:text-brand-primary hover:bg-brand-primary/5 transition-all duration-200 flex items-center justify-center gap-2"
                      >
                        <MessageCircle size={15} />
                        Chat
                      </button>

                      <button
                        onClick={() => {
                          // Uses existing backend join/leave logic.
                          if (!isAuthenticated) {
                            alert('Please login to join communities!');
                            return;
                          }
                          handleJoinLeave(c.id, joined);
                        }}
                        className="flex-1 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 bg-brand-primary text-brand-white hover:bg-brand-primary/90 hover:shadow-lg hover:shadow-brand-primary/25"
                      >
                        Join / Leave
                      </button>
                    </div>
                  </div>

                  {/* Bottom image */}
                  <div className="w-full">
                    <img
                      src={c.image}
                      alt={c.name}
                      loading="lazy"
                      className="w-full h-[200px] object-cover rounded-b-2xl"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = community1;
                      }}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {false && (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {sortedCommunities.slice(0, 6).map((community, index) => {
              const isJoined = community.members?.includes(user?.uid);
              const safeImage = community.image || communityImages[index % communityImages.length];

              return (
                <motion.div
                  key={community.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -8, transition: { duration: 0.25, ease: 'easeOut' } }}
                  className="premium-card overflow-hidden rounded-xl shadow-lg hover:shadow-2xl hover:shadow-brand-primary/15 transition-all duration-300 group flex flex-col bg-brand-white border border-brand-accent/20"
                >
                  {/* Large Cartoon Image (~40% of card height) */}
                  <div
                    className="relative overflow-hidden bg-gradient-to-br from-brand-accent/20 to-brand-primary/10"
                    style={{ minHeight: '220px', maxHeight: '220px' }}
                  >
                    <img
                      src={safeImage}
                      alt={community.name}
                      className="w-full h-full object-contain p-4 transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = communityImages[index % communityImages.length];
                      }}
                    />

                    {/* Category Badge */}
                    <div className="absolute top-4 left-4">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest bg-white/90 backdrop-blur-sm text-brand-primary shadow-lg border border-brand-accent/30">
                        {CATEGORY_ICONS[community.category]}
                        {community.category}
                      </span>
                    </div>
                    {/* Members Count Badge */}
                    <div className="absolute top-4 right-4">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold bg-white/90 backdrop-blur-sm text-brand-dark shadow-lg border border-brand-accent/30">
                        <Users size={13} className="text-brand-primary" />
                        {community.members.length}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 flex flex-col flex-1 gap-1.5">
                    {/* Community Name */}
                    <h3 className="text-lg font-bold font-serif text-brand-dark group-hover:text-brand-primary transition-colors leading-tight">
                      {community.name}
                    </h3>

                    {/* Location & Date Created */}
                    <div className="flex items-center gap-4 text-xs text-brand-dark/50 mt-0.5">
                      <span className="flex items-center gap-1.5 bg-brand-accent/20 px-2.5 py-1 rounded-md">
                        <MapPin size={11} className="text-brand-primary/60" />
                        {community.location}
                      </span>
                      <span className="flex items-center gap-1.5 bg-brand-accent/20 px-2.5 py-1 rounded-md">
                        <Calendar size={11} className="text-brand-primary/60" />
                        {formatDate(community.createdAt)}
                      </span>
                    </div>

                    {/* Short Description */}
                    <p className="text-sm text-brand-dark/70 leading-relaxed line-clamp-2 mt-2 mb-2">
                      {community.description}
                    </p>

                    {/* Spacer */}
                    <div className="flex-1"></div>

                    {/* Action Buttons */}
                    <div className="flex gap-2.5 pt-2 border-t border-brand-accent/30 mt-1">
                      {/* Chat Button */}
                      <button
                        onClick={() => {
                          window.location.href = `/community-chat/${community.id}`;
                        }}
                        className="flex-1 rounded-xl border-2 border-brand-accent/30 px-3 py-2.5 text-sm font-semibold text-brand-dark/80 hover:border-brand-primary hover:text-brand-primary hover:bg-brand-primary/5 transition-all duration-200 flex items-center justify-center gap-2"
                      >
                        <MessageCircle size={15} />
                        Chat
                      </button>
                      {/* Join/Leave Button */}
                      <button
                        onClick={() => handleJoinLeave(community.id, isJoined)}
                        className={`flex-1 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
                          isJoined
                            ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 hover:shadow-md'
                            : 'bg-brand-primary text-brand-white hover:bg-brand-primary/90 hover:shadow-lg hover:shadow-brand-primary/25'
                        }`}
                      >
                        {isJoined ? 'Leave' : 'Join'}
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
            className="fixed bottom-8 right-8 w-14 h-14 bg-brand-primary text-brand-white rounded-full shadow-lg hover:bg-brand-primary/90 flex items-center justify-center z-40"
          >
            <Plus size={24} />
          </motion.button>
        )}
      </div>

      {/* Create Community Modal */}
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
                <h3 className="text-2xl font-bold text-brand-dark">Create Community</h3>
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

              <form onSubmit={handleCreateCommunity} className="space-y-4">
                <label className="block">
                  <span className="text-sm font-medium text-brand-dark">Community Name</span>
                  <input
                    value={newCommunity.name}
                    onChange={(e) => setNewCommunity({ ...newCommunity, name: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-brand-accent/30 bg-brand-bg px-4 py-2.5 text-sm outline-none focus:border-brand-primary focus:bg-brand-white transition"
                    placeholder="My Community"
                    required
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-brand-dark">Category</span>
                  <select
                    value={newCommunity.category}
                    onChange={(e) => setNewCommunity({ ...newCommunity, category: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-brand-accent/30 bg-brand-bg px-4 py-2.5 text-sm outline-none focus:border-brand-primary focus:bg-brand-white transition"
                  >
                    {COMMUNITY_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-brand-dark">Description</span>
                  <textarea
                    value={newCommunity.description}
                    onChange={(e) => setNewCommunity({ ...newCommunity, description: e.target.value })}
                    rows={4}
                    className="mt-1 w-full rounded-lg border border-brand-accent/30 bg-brand-bg px-4 py-2.5 text-sm outline-none focus:border-brand-primary focus:bg-brand-white transition"
                    placeholder="What is this community about?"
                    required
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-brand-dark">Banner Image URL (optional)</span>
                  <input
                    value={newCommunity.bannerUrl}
                    onChange={(e) => setNewCommunity({ ...newCommunity, bannerUrl: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-brand-accent/30 bg-brand-bg px-4 py-2.5 text-sm outline-none focus:border-brand-primary focus:bg-brand-white transition"
                    placeholder="https://images.unsplash.com/..."
                  />
                </label>

                <button
                  type="submit"
                  className="w-full bg-brand-primary text-brand-white rounded-lg px-4 py-3 font-semibold hover:bg-brand-primary/90 transition"
                >
                  Create Community
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

