import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { motion } from 'framer-motion';
import dashboardIllustration from '../assets/dashboard.png';
import {
  Award,
  Clock,
  Users,
  Flame,
  Plus,
  Check,
  TrendingUp,
  Zap,
  Trophy,
  Target,
  Calendar,
  Compass,
  Activity,
  Sparkles,
  MapPin,
  Star,
  ChevronRight,
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import SectionTitle from '../components/ui/SectionTitle';
import MetricCard from '../components/ui/MetricCard';
import ChartCard from '../components/ui/ChartCard';
import StatusBadge from '../components/ui/StatusBadge';

// Mock analytics data
const generateMonthlyData = () => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  return months.map((month, idx) => ({
    name: month,
    hours: Math.floor(Math.random() * 40) + 10,
    activities: Math.floor(Math.random() * 5) + 1,
  }));
};

const RANK_COLORS = {
  Bronze: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-900', light: 'bg-amber-100', gradient: 'from-amber-500/20 to-amber-600/10' },
  Silver: { bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-900', light: 'bg-slate-100', gradient: 'from-slate-400/20 to-slate-500/10' },
  Gold: { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-900', light: 'bg-yellow-100', gradient: 'from-yellow-400/20 to-yellow-500/10' },
  Platinum: { bg: 'bg-indigo-50', border: 'border-indigo-200', text: 'text-indigo-900', light: 'bg-indigo-100', gradient: 'from-indigo-400/20 to-indigo-500/10' },
};

const RANK_REQUIREMENTS = {
  Bronze: { score: 0, label: 'Getting Started' },
  Silver: { score: 100, label: 'Active Volunteer' },
  Gold: { score: 300, label: 'Committed Leader' },
  Platinum: { score: 600, label: 'Impact Champion' },
};

const BADGES = [
  { id: 1, name: 'Tree Champion', icon: '🌲', description: 'Planted 50+ trees', earned: true },
  { id: 2, name: 'Education Mentor', icon: '📚', description: '100+ teaching hours', earned: true },
  { id: 3, name: 'Community Builder', icon: '🤝', description: 'Created 3+ communities', earned: false },
  { id: 4, name: 'Impact Leader', icon: '⭐', description: '500+ impact score', earned: false },
  { id: 5, name: 'Blood Hero', icon: '❤️', description: '5+ blood donations', earned: true },
  { id: 6, name: 'Consistency Star', icon: '✨', description: '4 weeks streak', earned: false },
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
          className="w-7 h-7 rounded-full border-2 border-brand-white object-cover shadow-sm hover:z-10 relative transition-transform hover:scale-110"
          loading="lazy"
        />
      ))}
      {remaining > 0 && (
        <div className="w-7 h-7 rounded-full border-2 border-brand-white bg-brand-accent flex items-center justify-center text-[9px] font-bold text-brand-dark/70 shadow-sm">
          +{remaining}
        </div>
      )}
    </div>
  );
};

export default function Dashboard() {
  const { user, isNGO, isLeader } = useAuth();
  const [stats, setStats] = useState({
    hours: 0,
    activitiesJoined: 0,
    activitiesCompleted: 0,
    communitiesJoined: 0,
  });
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [monthlyData] = useState(generateMonthlyData());
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [allActivities, allCommunities] = await Promise.all([
          api.activities.list(),
          api.communities.list(),
        ]);

        const userActivities = allActivities.filter((a) => a.participants?.includes(user?.uid));
        const userCommunities = allCommunities.filter((c) => c.members?.includes(user?.uid));
        const upcoming = userActivities.filter((a) => a.status === 'upcoming');
        const completed = userActivities.filter((a) => a.status === 'completed');

        // Prefer backend-calculated volunteerHours on user profile.
        // Fallback to summing completed activity hours from activity records.
        const fallbackHours = (completed || []).reduce((sum, a) => {
          const h = a?.hours || a?.duration || a?.hoursLogged || a?.teachingHours || 0;
          return sum + (Number.isFinite(Number(h)) ? Number(h) : 0);
        }, 0);

        setStats({
          hours: user?.volunteerHours ?? fallbackHours,
          activitiesJoined: userActivities.length,
          activitiesCompleted: completed.length,
          communitiesJoined: userCommunities.length,
        });

        setUpcomingEvents(upcoming);
        setCommunities(userCommunities.slice(0, 4));
        setRecentActivities(completed.slice(-5).reverse());
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      }
    };

    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const rankTiers = ['Bronze', 'Silver', 'Gold', 'Platinum'];
  const currentRankIndex = rankTiers.indexOf(user?.rank || 'Bronze');
  const currentRankInfo = RANK_REQUIREMENTS[user?.rank || 'Bronze'];
  const nextRankIndex = currentRankIndex + 1;
  const nextRankInfo = nextRankIndex < rankTiers.length ? RANK_REQUIREMENTS[rankTiers[nextRankIndex]] : null;
  const progressPercent = nextRankInfo
    ? Math.min(100, ((user?.impactScore || 0) / nextRankInfo.score) * 100)
    : 100;

  const communityCategories = communities.map((c) => ({ name: c.name, value: c.members.length }));
  const COLORS = ['#C96A28', '#8B5E3C', '#E8DCCF', '#D4A574'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Hero Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative rounded-[2rem] overflow-hidden min-h-[200px]"
      >
        <div className="absolute inset-0">
          <img
            src={dashboardIllustration}
            alt="Dashboard hero"
            className="w-full h-full object-contain rounded-[2rem]"
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-dark/80 via-brand-dark/50 to-transparent" />
        </div>
        <div className="relative z-10 p-8 md:p-12">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-primary/20 backdrop-blur-sm border border-brand-primary/30 mb-4">
            <Sparkles size={14} className="text-brand-primary" />
            <span className="text-xs font-semibold text-brand-primary uppercase tracking-wider">Dashboard</span>
          </div>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-brand-white">
              Welcome back, {user?.name?.split(' ')[0]} 👋
            </h1>

          <p className="mt-2 text-base text-brand-accent/80 max-w-lg">
            Here's your impact dashboard. Track your volunteer hours, achievements, and community involvement.
          </p>
        </div>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <motion.div whileHover={{ y: -4 }}>
          <MetricCard
            label="Volunteer Hours Earned"
            value={stats.hours}
            compliment="Service hours logged"
            icon={<Clock size={18} />}
            accent="bg-blue-100 text-blue-600"
          />
        </motion.div>
        <motion.div whileHover={{ y: -4 }}>
          <MetricCard
            label="Activities Joined"
            value={stats.activitiesJoined}
            compliment="Campaigns registered"
            icon={<Users size={18} />}
            accent="bg-green-100 text-green-600"
          />
        </motion.div>
        <motion.div whileHover={{ y: -4 }}>
          <MetricCard
            label="Completed"
            value={stats.activitiesCompleted}
            compliment="Impact events finished"
            icon={<Check size={18} />}
            accent="bg-emerald-100 text-emerald-600"
          />
        </motion.div>
        <motion.div whileHover={{ y: -4 }}>
          <MetricCard
            label="Communities Joined"
            value={stats.communitiesJoined}
            compliment="Active groups"
            icon={<Compass size={18} />}
            accent="bg-purple-100 text-purple-600"
          />
        </motion.div>
      </div>

      {/* Rank Progress */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="premium-card p-6 rounded-[2rem] border-brand-accent/40"
      >
        <div className="space-y-5">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-brand-dark/50 font-semibold">Progression System</p>
            <h3 className="mt-2 text-xl font-semibold text-brand-dark">Impact Rank Progress</h3>
          </div>

          <div className="flex items-center justify-between gap-4 flex-wrap">
            {rankTiers.map((rank, idx) => (
              <div key={rank} className="flex flex-col items-center gap-2">
                <div className={`rounded-full border-4 p-3 text-xl transition-all duration-300 ${
                  idx <= currentRankIndex
                    ? `${RANK_COLORS[rank].light} ${RANK_COLORS[rank].border} shadow-lg`
                    : 'bg-brand-bg border-brand-accent opacity-50'
                }`}>
                  {rank === 'Bronze' && '🥉'}
                  {rank === 'Silver' && '🥈'}
                  {rank === 'Gold' && '🥇'}
                  {rank === 'Platinum' && '💎'}
                </div>
                <span className={`text-xs font-semibold ${idx <= currentRankIndex ? 'text-brand-dark' : 'text-brand-dark/40'}`}>{rank}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-brand-dark">Current: {currentRankInfo.label}</span>
              <span className="text-xs text-brand-dark/60">{user?.impactScore || 0} / {nextRankInfo?.score || '∞'} points</span>
            </div>
            <div className="w-full bg-brand-bg rounded-full h-3 overflow-hidden border border-brand-accent/40">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-brand-primary to-brand-secondary rounded-full relative"
              >
                <div className="absolute inset-0 bg-white/20 rounded-full animate-pulse" />
              </motion.div>
            </div>
            {nextRankInfo && (
              <p className="text-xs text-brand-dark/60">{Math.max(0, nextRankInfo.score - (user?.impactScore || 0))} points to {rankTiers[nextRankIndex]}</p>
            )}
          </div>
        </div>
      </motion.div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Analytics Charts */}
          <div className="grid gap-6 md:grid-cols-2">
            <ChartCard title="Monthly Volunteer Hours">
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8DCCF" />
                  <XAxis dataKey="name" stroke="#2D2A26" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#2D2A26" style={{ fontSize: '12px' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E8DCCF', borderRadius: '12px' }} />
                  <Line type="monotone" dataKey="hours" stroke="#C96A28" strokeWidth={3} dot={{ fill: '#C96A28', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Activities Progress">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8DCCF" />
                  <XAxis dataKey="name" stroke="#2D2A26" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#2D2A26" style={{ fontSize: '12px' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E8DCCF', borderRadius: '12px' }} />
                  <Bar dataKey="activities" fill="#8B5E3C" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          {/* Community Distribution */}
          {communities.length > 0 && (
            <ChartCard title="Community Participation">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={communityCategories} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2} dataKey="value">
                    {communityCategories.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E8DCCF', borderRadius: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Upcoming Events */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="premium-card p-6 rounded-[2rem] border-brand-accent/40"
          >
            <h3 className="text-lg font-semibold text-brand-dark mb-4 flex items-center gap-2">
              <Calendar size={18} className="text-brand-primary" /> Upcoming Events
            </h3>
            <div className="space-y-3">
              {upcomingEvents.length === 0 ? (
                <div className="text-center py-6">
                  <div className="text-3xl mb-2">📅</div>
                  <p className="text-xs text-brand-dark/50 italic">No upcoming activities.</p>
                  <p className="text-xs text-brand-dark/40 mt-1">Check recommendations to find events!</p>
                </div>
              ) : (
                upcomingEvents.slice(0, 3).map((event) => (
                  <motion.div
                    key={event.id}
                    whileHover={{ x: 4 }}
                    className="rounded-2xl bg-brand-bg p-3 border border-brand-accent/40 cursor-pointer group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm text-brand-dark truncate group-hover:text-brand-primary transition">{event.title}</div>
                        <div className="mt-1 text-xs text-brand-dark/60 flex items-center gap-1">
                          <Calendar size={10} />
                          {event.date}
                        </div>
                      </div>
                      <ChevronRight size={14} className="text-brand-dark/30 group-hover:text-brand-primary transition flex-shrink-0" />
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>

          {/* Achievements */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="premium-card p-6 rounded-[2rem] border-brand-accent/40"
          >
            <h3 className="text-lg font-semibold text-brand-dark mb-4 flex items-center gap-2">
              <Trophy size={18} className="text-brand-primary" /> Achievements
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {BADGES.map((badge) => (
                <motion.div
                  key={badge.id}
                  whileHover={{ scale: 1.05 }}
                  className={`rounded-2xl p-3 text-center transition-all duration-200 ${
                    badge.earned
                      ? 'bg-gradient-to-br from-brand-bg to-brand-accent/30 border border-brand-accent/40 shadow-sm'
                      : 'bg-brand-bg/40 border border-brand-accent/20 opacity-50'
                  }`}
                >
                  <div className="text-2xl">{badge.icon}</div>
                  <div className="text-xs font-semibold text-brand-dark mt-1">{badge.name}</div>
                  {badge.earned && (
                    <div className="mt-1 inline-flex items-center gap-0.5 text-[9px] text-green-600 font-medium">
                      <Check size={8} /> Earned
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* My Communities */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="premium-card p-6 rounded-[2rem] border-brand-accent/40"
          >
            <h3 className="text-lg font-semibold text-brand-dark mb-4 flex items-center gap-2">
              <Users size={18} className="text-brand-primary" /> My Communities
            </h3>
            <div className="space-y-2">
              {communities.length === 0 ? (
                <div className="text-center py-6">
                  <div className="text-3xl mb-2">🤝</div>
                  <p className="text-xs text-brand-dark/50 italic">Join communities to see them here.</p>
                </div>
              ) : (
                communities.map((comm) => (
                  <motion.div
                    key={comm.id}
                    whileHover={{ x: 4 }}
                    className="rounded-2xl bg-brand-bg p-3 border border-brand-accent/40 group cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm text-brand-dark truncate group-hover:text-brand-primary transition">{comm.name}</div>
                        <div className="mt-1 text-xs text-brand-dark/60 flex items-center gap-1">
                          <Users size={10} /> {comm.members?.length || 0} members
                        </div>
                      </div>
                      <ChevronRight size={14} className="text-brand-dark/30 group-hover:text-brand-primary transition flex-shrink-0" />
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Recent Activity Feed */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="premium-card p-6 rounded-[2rem] border-brand-accent/40"
      >
        <h3 className="text-xl font-semibold text-brand-dark mb-6 flex items-center gap-2">
          <Activity size={20} className="text-brand-primary" /> Recent Activity
        </h3>
        <div className="space-y-3">
          {recentActivities.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-3">🚀</div>
              <p className="text-sm text-brand-dark/50 italic">No completed activities yet.</p>
              <p className="text-xs text-brand-dark/40 mt-1">Join an activity and start making an impact!</p>
            </div>
          ) : (
            recentActivities.map((activity, idx) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="flex gap-3 items-start p-4 rounded-2xl bg-brand-bg border border-brand-accent/40 hover:border-brand-primary/30 transition-all group"
              >
                <div className="flex-shrink-0 mt-0.5 p-2 bg-green-50 rounded-full group-hover:scale-110 transition-transform">
                  <Check size={14} className="text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-brand-dark group-hover:text-brand-primary transition-colors">{activity.title}</div>
                  <div className="text-xs text-brand-dark/60 mt-1 flex items-center gap-2">
                    <Calendar size={10} />
                    {activity.date}
                    <span className="inline-block w-1 h-1 rounded-full bg-brand-dark/20" />
                    4 hours logged
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <ParticipantAvatars participants={activity.participantProfiles} max={2} />
                </div>
              </motion.div>
            ))
          )}
        </div>
      </motion.div>
    </div>
  );
}