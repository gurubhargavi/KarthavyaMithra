import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Search,
  Plus,
  X,
  Calendar,
  TrendingUp,
  Sparkles,
  MessageCircle,
  Leaf,
  Heart,
  Zap,
  Shield,
  Globe,
  BookOpen,
  Smile,
  Briefcase,
  MapPin,
  Star,
  Mail,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';

import CommunityGrid from '../components/CommunityGrid';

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

      // If backend returns empty, use local sample UI.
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
            description: 'Health camps, awareness drives, and support sessions for local communities.',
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
        ];

        const enrichedSample = sample.map((c, idx) => ({
          ...c,
          rating: 4 + (idx % 2),
          activitiesCount: 8 + idx * 2,
          isNew: idx === 0,
          isTrending: (c.members?.length || 0) >= 3,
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
      // Avoid noisy console crashes when backend isn't running.
      alert(err?.message || 'Failed to update membership');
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

  // Derive stable join state for the featured (UI) cards.
  // Backend communities are loaded in `communities` with real ids.
const featuredBackendIndex = React.useMemo(() => {
  if (!Array.isArray(communities) || communities.length === 0) return new Map();
  return new Map(communities.map((c) => [c.id, c]));
}, [communities]);


  return (
    <div className="relative overflow-x-hidden bg-gradient-to-b from-[#FAF7F2] via-[#FFFDF9] to-[#FAF7F2]">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">

    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FDF9F5] border border-[#D8D3CC] text-[#6B5B4A] shadow-[0_6px_18px_rgba(0,0,0,0.08)]">
        <Sparkles size={16} className="text-[#C96A28]" />
        <span className="text-sm font-semibold">
          Premium NGO-style communities, built for real-world impact
        </span>
      </div>

      <h4 className="text-lg font-medium text-[#6B5B4A]">
        Hello,{" "}
        <span className="font-semibold text-[#2D2A26]">
          {isAuthenticated ? user?.name : "Community Builder"}
        </span>{" "}
        👋
      </h4>

      <h1 className="font-serif text-[#2D2A26] font-bold leading-[1.05] text-5xl lg:text-6xl">
        Grow together,
        <br />
        <span className="italic text-[#C96A28]">serve locally</span>,
        <br />
        build impact
      </h1>

      <p
  className="mt-4 max-w-xl text-[22px] leading-9 text-[#6B5B4A] italic"
  style={{ fontFamily: "'Cormorant Garamond', serif" }}
>
  Find people who care about the same things you do.
  Laugh together, learn together, lend a helping hand,
  and make every small act of kindness count.
</p>

      <div className="flex flex-wrap gap-4 pt-1">

        <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white border border-[#E8DCCF] shadow-sm hover:shadow-md transition">
          <Users size={18} className="text-[#C96A28]" />
          <div>
            <p className="text-xl font-bold text-[#2D2A26]">
              {totalMembers}+
            </p>
            <p className="text-sm text-[#6B5B4A]">
              Members
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white border border-[#E8DCCF] shadow-sm hover:shadow-md transition">
          <Calendar size={18} className="text-[#C96A28]" />
          <div>
            <p className="text-xl font-bold text-[#2D2A26]">
              {communities.length}
            </p>
            <p className="text-sm text-[#6B5B4A]">
              Communities
            </p>
          </div>
        </div>

      </div>

      <div className="flex flex-wrap gap-4 pt-0">

  {/* Search Communities Button */}
  <button
    onClick={() =>
      document
        .getElementById("communities-search")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        })
    }
    className="flex items-center justify-center gap-2 rounded-xl bg-[#C96A28] px-6 py-3 min-w-[220px] text-white font-semibold shadow-lg hover:bg-[#B75D20] transition-all duration-300"
  >
    <Search size={18} />
    <span>Search Communities</span>
  </button>

  {/* Create Community Button */}
  <button
    onClick={() => {
      if (!isAuthenticated) {
        alert("Please login to create communities!");
        return;
      }
      setShowCreateModal(true);
    }}
    className="flex items-center justify-center gap-2 rounded-xl border-2 border-[#2D2A26] bg-white px-6 py-3 min-w-[220px] text-[#2D2A26] font-semibold shadow-sm hover:bg-[#FFF4EB] hover:border-[#C96A28] hover:text-[#C96A28] transition-all duration-300"
  >
    <Plus size={18} />
    <span>Create Community</span>
  </button>

</div>

    </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.65, delay: 0.08 }} className="relative">
          <div className="absolute inset-0 bg-brand-accent/20 blur-3xl -z-10 rounded-full scale-75" />
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-3xl overflow-hidden border-4 border-brand-white bg-gradient-to-br from-brand-accent/20 to-brand-primary/10 shadow-xl">
              <img
                src={communityImages[0]}
                alt="Community illustration"
                className="w-full h-full object-cover aspect-[4/5] scale-105 hover:scale-110 transition-transform duration-500"
                loading="lazy"
              />
            </div>
            <div className="rounded-[2.2rem] overflow-hidden border-4 border-brand-white bg-gradient-to-br from-brand-accent/20 to-brand-primary/10 shadow-xl mt-5">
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

      <section className="bg-brand-accent/30 py-12 border-y border-brand-accent/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold font-serif text-brand-dark">Community Impact Stats</h2>
            <p className="text-brand-dark/60 mt-2">Our growing network of changemakers and community builders.</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4 }} className="premium-card p-6 flex flex-col items-center text-center relative overflow-hidden group">
              <div className="p-3 bg-brand-accent/40 rounded-xl text-brand-primary mb-4 group-hover:scale-110 transition-transform">
                <Users size={24} />
              </div>
              <h3 className="text-3xl md:text-4xl font-bold text-brand-dark font-sans leading-none">{totalMembers}</h3>
              <span className="font-semibold text-brand-dark/80 mt-2 text-sm md:text-base">Total Members</span>
              <span className="text-xs text-brand-dark/50 mt-1">Across all communities</span>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4 }} className="premium-card p-6 flex flex-col items-center text-center relative overflow-hidden group">
              <div className="p-3 bg-brand-accent/40 rounded-xl text-brand-primary mb-4 group-hover:scale-110 transition-transform">
                <Sparkles size={24} />
              </div>
              <h3 className="text-3xl md:text-4xl font-bold text-brand-dark font-sans leading-none">{communities.length}</h3>
              <span className="font-semibold text-brand-dark/80 mt-2 text-sm md:text-base">Communities</span>
              <span className="text-xs text-brand-dark/50 mt-1">Active and growing</span>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4 }} className="premium-card p-6 flex flex-col items-center text-center relative overflow-hidden group">
              <div className="p-3 bg-brand-accent/40 rounded-xl text-brand-primary mb-4 group-hover:scale-110 transition-transform">
                <Calendar size={24} />
              </div>
              <h3 className="text-3xl md:text-4xl font-bold text-brand-dark font-sans leading-none">{Math.floor(communities.length * 2.5)}</h3>
              <span className="font-semibold text-brand-dark/80 mt-2 text-sm md:text-base">Activities</span>
              <span className="text-xs text-brand-dark/50 mt-1">Organized this month</span>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4 }} className="premium-card p-6 flex flex-col items-center text-center relative overflow-hidden group">
              <div className="p-3 bg-brand-accent/40 rounded-xl text-brand-primary mb-4 group-hover:scale-110 transition-transform">
                <TrendingUp size={24} />
              </div>
              <h3 className="text-3xl md:text-4xl font-bold text-brand-dark font-sans leading-none">{Math.floor(totalMembers * 0.3)}</h3>
              <span className="font-semibold text-brand-dark/80 mt-2 text-sm md:text-base">Active Today</span>
              <span className="text-xs text-brand-dark/50 mt-1">Community builders</span>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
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

        {/* Explore Featured Communities (keep UI cards, but map join to backend IDs) */}
        <div className="mt-10">
          <div className="text-center max-w-2xl mx-auto mb-6">
            <h2 className="text-2xl md:text-3xl font-bold font-serif text-brand-dark">Explore Featured Communities</h2>
            <p className="text-brand-dark/60 mt-2">Join a community and turn ideas into action.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {(
              [
                {
                  id: 'green-earth-volunteers',
                  name: 'Green Earth Volunteers',
                  category: 'Environment',
                  membersCount: 128,
                  location: 'Bangalore, India',
                  description: 'Neighborhood cleanups, compost drives, and tree-care missions.',
                  image: community1,
                },
                {
                  id: 'education-for-all',
                  name: 'Education For All',
                  category: 'Education',
                  membersCount: 96,
                  location: 'Pune, India',
                  description: 'Peer tutoring and learning circles for students every week.',
                  image: community2,
                },
                {
                  id: 'blood-donors-network',
                  name: 'Blood Donors Network',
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
                  id: 'animal-care-society',
                  name: 'Animal Care Society',
                  category: 'Health',
                  membersCount: 115,
                  location: 'Mumbai, India',
                  description: 'Community-led animal care, support drives, and adoption support.',
                  image: community5,
                },
                {
                  id: 'disaster-relief-team',
                  name: 'Disaster Relief Team',
                  category: 'Rural Development',
                  membersCount: 82,
                  location: 'Nagpur, India',
                  description: 'Rapid response initiatives that improve resilience during emergencies.',
                  image: community1,
                },
              ]
            ).map((c) => {
              // Featured cards keep the UI look, but join/leave uses the REAL backend community id when available.
              const serverCommunity = Array.isArray(sortedCommunities)
                ? sortedCommunities.find((x) => x?.id === c.id)
                : null;

              // Fallback: if backend doesn't have these hardcoded IDs, bind join/leave to the first 6 backend communities.
              const fallbackBackend = Array.isArray(sortedCommunities)
                ? sortedCommunities.find((x) => x?.name === c.name) 
                : null;

              const backendId = serverCommunity?.id || fallbackBackend?.id;
              

              // Use the backend community by resolved id (more reliable than using fallback object).
              const joinedSource = backendId ? featuredBackendIndex.get(backendId) : null;
              const joined = !!(user?.uid && Array.isArray(joinedSource?.members) && joinedSource.members.includes(user.uid));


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
                        <span>{(serverCommunity || fallbackBackend)?.members?.length || c.membersCount} Members</span>
                      </div>
                      <div className="flex items-center gap-2 bg-brand-accent/20 px-2.5 py-1 rounded-md">
                        <MapPin size={11} className="text-brand-primary/60" />
                        <span className="truncate">{(serverCommunity || fallbackBackend)?.location || c.location}</span>
                      </div>
                    </div>

                    <p className="text-sm text-brand-dark/70 leading-relaxed line-clamp-2 mt-3">{c.description}</p>

                    <div className="mt-auto pt-4 border-t border-brand-accent/30 flex gap-2.5">
                      <button
                        onClick={() => {
                          if (backendId) window.location.href = `/community-chat/${backendId}`;
                        }}
                        className="flex-1 rounded-xl border-2 border-brand-accent/30 px-3 py-2.5 text-sm font-semibold text-brand-dark/80 hover:border-brand-primary hover:text-brand-primary hover:bg-brand-primary/5 transition-all duration-200 flex items-center justify-center gap-2"
                      >
                        <MessageCircle size={15} />
                        Chat
                      </button>

                      <button
                        disabled={!backendId}
                        onClick={() => {
                          if (!backendId) return;
                          handleJoinLeave(backendId, joined);
                        }}
                      className={`flex-1 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2 shadow-lg
${
  joined
    ? "bg-[#C96A28] hover:bg-[#B75D20] text-white"
    : "bg-[#C96A28] hover:bg-[#B75D20] text-white"
}
disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        {joined ? 'Leave' : 'Join'}
                      </button>
                    </div>
                  </div>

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
                <button onClick={() => setShowCreateModal(false)} className="p-2 hover:bg-brand-accent/20 rounded-lg transition">
                  <X size={20} />
                </button>
              </div>

              {formError && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{formError}</div>}
              {formSuccess && <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">{formSuccess}</div>}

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

                <button type="submit" className="w-full bg-brand-primary text-brand-white rounded-lg px-4 py-3 font-semibold hover:bg-brand-primary/90 transition">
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

