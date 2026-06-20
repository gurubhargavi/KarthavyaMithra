import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { motion } from 'framer-motion';
import { 
  Award, Clock, Users, Flame, Plus, Check, MapPin, 
  Sparkles, Calendar, BookOpen, Compass, ChevronRight, CheckCircle2 
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user, isNGO, isLeader } = useAuth();
  
  // States
  const [stats, setStats] = useState({
    hours: user?.volunteerHours || 0,
    communitiesCount: 0,
    activitiesCount: 0,
    score: user?.impactScore || 0,
    rank: user?.rank || 'Bronze'
  });
  
  const [recommendedActivities, setRecommendedActivities] = useState([]);
  const [recommendedCommunities, setRecommendedCommunities] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  
  // NGO Panel States
  const [ngoStats, setNgoStats] = useState(null);
  const [volunteerLogs, setVolunteerLogs] = useState([]);
  const [activeTab, setActiveTab] = useState('overview'); // overview, manage_volunteers

  // Create Activity form state (for NGOs/Leaders)
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newActivity, setNewActivity] = useState({
    title: '', description: '', date: '', location: '', category: 'Tree Plantation',
    maxParticipants: 20, treesPlanted: 0, teachingHours: 0
  });
  const [actionLoading, setActionLoading] = useState(false);
  const [actionSuccess, setActionSuccess] = useState(null);

  const loadDashboardData = async () => {
    try {
      // 1. Fetch recommendations
      const recActs = await api.activities.getRecommendations();
      setRecommendedActivities(recActs);

      // 2. Fetch communities to filter recommendations and counts
      const communities = await api.communities.list();
      const joinedComm = communities.filter(c => c.members.includes(user.uid));
      
      const unjoinedComm = communities
        .filter(c => !c.members.includes(user.uid))
        .filter(c => user.interests.includes(c.category) || user.interests.length === 0);
      
      setRecommendedCommunities(unjoinedComm.slice(0, 3));

      // 3. Fetch all user activities
      const acts = await api.activities.list();
      const userActs = acts.filter(a => a.participants.includes(user.uid));
      const upcoming = userActs.filter(a => a.status === 'upcoming');
      const completed = userActs.filter(a => a.status === 'completed');

      setUpcomingEvents(upcoming);
      setRecentActivities(completed);

      // Set user stats
      setStats({
        hours: user.volunteerHours || 0,
        communitiesCount: joinedComm.length,
        activitiesCount: completed.length,
        score: user.impactScore || 0,
        rank: user.rank || 'Bronze'
      });

      // 4. Load NGO data if NGO role
      if (isNGO) {
        const statsData = await api.ngo.getStats();
        setNgoStats(statsData);

        const logs = await api.ngo.getVolunteers();
        setVolunteerLogs(logs);
      }
    } catch (err) {
      console.error("Dashboard data load failure:", err);
    }
  };

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  // Join activity handler
  const handleJoinActivity = async (id) => {
    try {
      await api.activities.join(id);
      loadDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to register');
    }
  };

  // Join community handler
  const handleJoinCommunity = async (id) => {
    try {
      await api.communities.join(id);
      loadDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to join');
    }
  };

  // Complete activity handler (for NGOs/organizers)
  const handleMarkComplete = async (id) => {
    try {
      await api.activities.complete(id);
      loadDashboardData();
      alert('Activity completed successfully! Volunteers have been rewarded.');
    } catch (err) {
      alert(err.message || 'Failed to complete activity');
    }
  };

  // Volunteer approval handler
  const handleApproveVolunteer = async (logId) => {
    try {
      await api.ngo.approveVolunteer({ participationId: logId, hours: 4 });
      loadDashboardData();
    } catch (err) {
      alert(err.message || 'Approval failed');
    }
  };

  // Create activity submit handler
  const handleCreateActivity = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await api.activities.create(newActivity);
      setActionSuccess('Activity successfully scheduled!');
      setNewActivity({
        title: '', description: '', date: '', location: '', category: 'Tree Plantation',
        maxParticipants: 20, treesPlanted: 0, teachingHours: 0
      });
      loadDashboardData();
      setTimeout(() => {
        setShowCreateModal(false);
        setActionSuccess(null);
      }, 1500);
    } catch (err) {
      alert(err.message || 'Failed to create activity');
    } finally {
      setActionLoading(false);
    }
  };

  const getRankColor = (rank) => {
    switch (rank) {
      case 'Platinum': return 'bg-gradient-to-r from-blue-100 to-indigo-100 border-indigo-300 text-indigo-800';
      case 'Gold': return 'bg-gradient-to-r from-amber-100 to-yellow-100 border-amber-300 text-amber-800';
      case 'Silver': return 'bg-gradient-to-r from-gray-100 to-slate-200 border-slate-300 text-slate-700';
      default: return 'bg-gradient-to-r from-orange-100 to-amber-100 border-orange-200 text-orange-800';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-brand-white p-6 rounded-2xl border border-brand-accent/50 shadow-sm">
        <div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-brand-dark">
            Howdy, {user?.name.split(' ')[0]} 👋
          </h1>
          <p className="text-brand-dark/50 text-sm mt-1">Here is a summary of your community footprint and recommendations.</p>
        </div>
        
        {(isNGO || isLeader) && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2.5 bg-brand-primary text-brand-white font-semibold rounded-xl text-sm hover:bg-brand-primary/95 flex items-center gap-2 shadow-sm transition-all"
          >
            <Plus size={16} /> Host Activity
          </button>
        )}
      </div>

      {/* CORE METRICS GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Hours Logged */}
        <div className="bg-brand-white border border-brand-accent/60 p-5 rounded-2xl shadow-premium flex flex-col justify-between">
          <div className="flex justify-between items-center text-brand-secondary">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-dark/50">Service Hours</span>
            <Clock size={20} className="text-brand-primary" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl sm:text-3xl font-bold text-brand-dark leading-none">{stats.hours} hrs</h3>
            <div className="w-full bg-brand-bg rounded-full h-1.5 mt-3">
              <div className="bg-brand-primary h-1.5 rounded-full" style={{ width: `${Math.min(100, (stats.hours/100)*100)}%` }}></div>
            </div>
            <span className="text-[10px] text-brand-dark/40 mt-1 block">Goal: 100 hours</span>
          </div>
        </div>

        {/* Communities */}
        <div className="bg-brand-white border border-brand-accent/60 p-5 rounded-2xl shadow-premium flex flex-col justify-between">
          <div className="flex justify-between items-center text-brand-secondary">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-dark/50">Communities</span>
            <Users size={20} className="text-brand-primary" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl sm:text-3xl font-bold text-brand-dark leading-none">{stats.communitiesCount} joined</h3>
            <span className="text-[10px] text-brand-dark/40 mt-3 block">Actively collaborating</span>
          </div>
        </div>

        {/* Activities completed */}
        <div className="bg-brand-white border border-brand-accent/60 p-5 rounded-2xl shadow-premium flex flex-col justify-between">
          <div className="flex justify-between items-center text-brand-secondary">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-dark/50">Events Done</span>
            <CheckCircle2 size={20} className="text-brand-primary" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl sm:text-3xl font-bold text-brand-dark leading-none">{stats.activitiesCount} activities</h3>
            <span className="text-[10px] text-brand-dark/40 mt-3 block">Completed campaigns</span>
          </div>
        </div>

        {/* Impact Score */}
        <div className="bg-brand-white border border-brand-accent/60 p-5 rounded-2xl shadow-premium flex flex-col justify-between">
          <div className="flex justify-between items-center text-brand-secondary">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-dark/50">Impact Score</span>
            <Flame size={20} className="text-brand-primary" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl sm:text-3xl font-bold text-brand-dark leading-none">{stats.score} pts</h3>
            <span className="text-[10px] text-brand-dark/40 mt-3 block">Hours + completions</span>
          </div>
        </div>

        {/* Rank Badge */}
        <div className={`border p-5 rounded-2xl shadow-premium flex flex-col justify-between col-span-2 lg:col-span-1 ${getRankColor(stats.rank)}`}>
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold uppercase tracking-wider opacity-65">Impact Rank</span>
            <Award size={20} />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl sm:text-3xl font-serif font-bold leading-none">{stats.rank}</h3>
            <span className="text-[10px] opacity-75 mt-3 block">Rank tier of social contribution</span>
          </div>
        </div>

      </div>

      {/* NGO SPECIFIC PANEL WIDGET */}
      {isNGO && ngoStats && (
        <div className="bg-brand-white border border-brand-primary/20 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-brand-accent/60 pb-3">
            <h2 className="font-serif text-2xl font-bold text-brand-dark flex items-center gap-2">
              🛡️ NGO Collaboration Hub
            </h2>
            <div className="flex gap-2 text-xs">
              <button 
                onClick={() => setActiveTab('overview')}
                className={`px-3 py-1.5 rounded-lg font-semibold ${activeTab === 'overview' ? 'bg-brand-primary text-brand-white' : 'bg-brand-bg text-brand-dark'}`}
              >
                Stats & Active Events
              </button>
              <button 
                onClick={() => setActiveTab('manage_volunteers')}
                className={`px-3 py-1.5 rounded-lg font-semibold ${activeTab === 'manage_volunteers' ? 'bg-brand-primary text-brand-white' : 'bg-brand-bg text-brand-dark'}`}
              >
                Approve Volunteers
              </button>
            </div>
          </div>

          {activeTab === 'overview' ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-4 bg-brand-bg rounded-xl border border-brand-accent/40 text-center">
                <span className="text-xs text-brand-dark/50 block font-semibold uppercase">Total Campaigns Hosted</span>
                <span className="text-2xl font-bold block mt-1 text-brand-dark">{ngoStats.activitiesCount}</span>
              </div>
              <div className="p-4 bg-brand-bg rounded-xl border border-brand-accent/40 text-center">
                <span className="text-xs text-brand-dark/50 block font-semibold uppercase">Enrolled Members</span>
                <span className="text-2xl font-bold block mt-1 text-brand-dark">{ngoStats.totalVolunteersTracked}</span>
              </div>
              <div className="p-4 bg-brand-bg rounded-xl border border-brand-accent/40 text-center">
                <span className="text-xs text-brand-dark/50 block font-semibold uppercase">Trees Planted</span>
                <span className="text-2xl font-bold block mt-1 text-brand-primary">{ngoStats.totalTreesPlanted} 🌲</span>
              </div>
              <div className="p-4 bg-brand-bg rounded-xl border border-brand-accent/40 text-center">
                <span className="text-xs text-brand-dark/50 block font-semibold uppercase">Teaching Hours</span>
                <span className="text-2xl font-bold block mt-1 text-brand-dark">{ngoStats.totalTeachingHours} hrs</span>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-brand-accent text-xs font-semibold text-brand-dark/60 uppercase bg-brand-bg">
                    <th className="py-2.5 px-4">Volunteer</th>
                    <th className="py-2.5 px-4">Activity</th>
                    <th className="py-2.5 px-4">Date</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-accent/30 text-xs">
                  {volunteerLogs.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-4 text-center text-brand-dark/50">No volunteer registers found for your activities.</td>
                    </tr>
                  ) : (
                    volunteerLogs.map(log => (
                      <tr key={log.id} className="hover:bg-brand-bg/50">
                        <td className="py-3 px-4 flex items-center gap-2">
                          <img src={log.userAvatar} className="w-6 h-6 rounded-full" alt="" />
                          <div>
                            <span className="font-bold block text-brand-dark">{log.userName}</span>
                            <span className="text-[10px] text-brand-dark/40">{log.userEmail}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-semibold text-brand-dark">{log.activityTitle}</td>
                        <td className="py-3 px-4 text-brand-dark/70">{log.date}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${log.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                            {log.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          {log.status !== 'completed' && (
                            <button
                              onClick={() => handleApproveVolunteer(log.id)}
                              className="px-2.5 py-1 bg-brand-primary text-brand-white rounded-lg hover:bg-brand-primary/90 transition-colors font-bold text-[10px]"
                            >
                              Approve Hours
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* DUAL WORKSPACE LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: RECOMMENDATIONS & DISCOVERY (2 COLS) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Smart Recommended Activities */}
          <div className="space-y-4">
            <h2 className="text-xl md:text-2xl font-serif font-bold text-brand-dark flex items-center gap-2">
              <Sparkles size={20} className="text-brand-primary animate-pulse" /> Recommended For You
            </h2>
            
            <div className="grid grid-cols-1 gap-4">
              {recommendedActivities.length === 0 ? (
                <div className="p-6 bg-brand-white border border-brand-accent/60 rounded-2xl text-center text-sm text-brand-dark/50">
                  Join more communities or add interests in your profile to trigger suggestions!
                </div>
              ) : (
                recommendedActivities.map(act => (
                  <div key={act.id} className="premium-card p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] bg-brand-primary/10 text-brand-primary font-bold px-2 py-0.5 rounded-full uppercase">{act.category}</span>
                      <h4 className="font-serif text-lg font-bold text-brand-dark mt-1">{act.title}</h4>
                      <p className="text-xs text-brand-dark/60 line-clamp-1">{act.description}</p>
                      <div className="flex gap-4 text-xs text-brand-dark/45 mt-2">
                        <span className="flex items-center gap-1"><Calendar size={12} /> {act.date}</span>
                        <span className="flex items-center gap-1"><MapPin size={12} /> {act.location.split(',')[0]}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleJoinActivity(act.id)}
                      className="px-4 py-2 bg-brand-primary text-brand-white text-xs font-semibold rounded-xl hover:bg-brand-primary/95 transition-all w-full sm:w-auto text-center"
                    >
                      Join Activity
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recommended Communities */}
          <div className="space-y-4">
            <h2 className="text-xl md:text-2xl font-serif font-bold text-brand-dark flex items-center gap-2">
              <Compass size={20} className="text-brand-primary" /> Suggested Communities
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {recommendedCommunities.map(comm => (
                <div key={comm.id} className="premium-card overflow-hidden flex flex-col justify-between">
                  <div className="h-20 bg-cover bg-center" style={{ backgroundImage: `url(${comm.bannerUrl})` }}></div>
                  <div className="p-4 space-y-2 flex-grow flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] bg-brand-accent text-brand-secondary font-bold px-2 py-0.5 rounded-full">{comm.category}</span>
                      <h4 className="font-serif font-bold text-sm text-brand-dark mt-1 line-clamp-1">{comm.name}</h4>
                      <p className="text-xs text-brand-dark/50 mt-1 line-clamp-2 leading-relaxed">{comm.description}</p>
                    </div>
                    <button
                      onClick={() => handleJoinCommunity(comm.id)}
                      className="w-full py-1.5 border border-brand-primary/30 text-brand-primary text-xs font-semibold rounded-lg hover:bg-brand-primary/5 transition-all mt-4"
                    >
                      Join Group
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: TIMELINES & SCHEDULES (1 COL) */}
        <div className="space-y-8">
          
          {/* Upcoming Events Schedule */}
          <div className="bg-brand-white border border-brand-accent/60 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="font-serif text-lg font-bold text-brand-dark border-b border-brand-accent/50 pb-2 flex items-center gap-2">
              📅 My Schedule
            </h2>
            <div className="space-y-3">
              {upcomingEvents.length === 0 ? (
                <div className="p-4 text-center text-xs text-brand-dark/40 bg-brand-bg rounded-xl">
                  No upcoming activities joined. Check recommendations!
                </div>
              ) : (
                upcomingEvents.map(event => (
                  <div key={event.id} className="p-3 bg-brand-bg rounded-xl border border-brand-accent/40 space-y-2 relative group">
                    <div className="flex justify-between items-start">
                      <h4 className="font-bold text-xs text-brand-dark truncate pr-4">{event.title}</h4>
                      {/* Allow completed triggers for host */}
                      {(event.organizerId === user.uid || isNGO) && (
                        <button
                          onClick={() => handleMarkComplete(event.id)}
                          className="text-[9px] bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded hover:bg-green-200 transition-colors"
                        >
                          Complete
                        </button>
                      )}
                    </div>
                    <div className="flex justify-between text-[10px] text-brand-dark/50">
                      <span>{event.date}</span>
                      <span className="truncate max-w-[120px]">{event.location.split(',')[0]}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Completed Activities */}
          <div className="bg-brand-white border border-brand-accent/60 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="font-serif text-lg font-bold text-brand-dark border-b border-brand-accent/50 pb-2">
              📜 Contribution Feed
            </h2>
            <div className="space-y-3">
              {recentActivities.length === 0 ? (
                <div className="p-4 text-center text-xs text-brand-dark/40 bg-brand-bg rounded-xl">
                  Completed events will show here.
                </div>
              ) : (
                recentActivities.map(act => (
                  <div key={act.id} className="flex gap-3 items-start p-1">
                    <div className="p-1.5 bg-green-50 text-green-600 rounded-full mt-0.5 flex-shrink-0">
                      <Check size={12} />
                    </div>
                    <div>
                      <span className="block text-xs font-semibold text-brand-dark">{act.title}</span>
                      <span className="block text-[10px] text-brand-dark/40">Logged 4 service hours &bull; Approved</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

      {/* CREATE ACTIVITY MODAL (NGOs/Leaders only) */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-brand-dark/40 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg bg-brand-white border border-brand-accent p-6 rounded-2xl shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center border-b border-brand-accent pb-2">
              <h3 className="font-serif text-xl font-bold text-brand-dark">Schedule New Activity</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-brand-dark/50 hover:text-brand-dark font-bold text-sm">Close</button>
            </div>

            {actionSuccess && (
              <div className="p-3 bg-green-50 text-green-700 border border-green-200 text-xs rounded-xl font-bold">
                {actionSuccess}
              </div>
            )}

            <form onSubmit={handleCreateActivity} className="space-y-3.5 text-sm">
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
                    <option value="Tree Plantation">Tree Plantation</option>
                    <option value="Blood Donation">Blood Donation</option>
                    <option value="Community Clean-up">Community Clean-up</option>
                    <option value="Teaching Children">Teaching Children</option>
                    <option value="Awareness Campaigns">Awareness Campaigns</option>
                    <option value="Study Groups">Study Groups</option>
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
                  <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Trees Planted Target (if environmental)</label>
                  <input 
                    type="number"
                    value={newActivity.treesPlanted} onChange={e => setNewActivity({...newActivity, treesPlanted: Number(e.target.value)})}
                    className="w-full px-3 py-2 border border-brand-accent bg-brand-bg rounded-xl focus:outline-none focus:border-brand-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-dark/70 mb-1">Teaching Hours Target (if tutoring)</label>
                  <input 
                    type="number"
                    value={newActivity.teachingHours} onChange={e => setNewActivity({...newActivity, teachingHours: Number(e.target.value)})}
                    className="w-full px-3 py-2 border border-brand-accent bg-brand-bg rounded-xl focus:outline-none focus:border-brand-primary"
                  />
                </div>
              </div>

              <button
                type="submit" disabled={actionLoading}
                className="w-full py-2.5 bg-brand-primary text-brand-white font-semibold rounded-xl text-sm hover:bg-brand-primary/95 transition-all mt-4"
              >
                {actionLoading ? 'Scheduling...' : 'Host Activity & Notify Members'}
              </button>
            </form>
          </motion.div>
        </div>
      )}

    </div>
  );
}
