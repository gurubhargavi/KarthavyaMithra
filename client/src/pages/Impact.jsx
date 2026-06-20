import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Award, Flame, Users, Leaf, BookOpen, Clock, Heart, TrendingUp, Trophy } from 'lucide-react';

export default function Impact() {
  const [rankings, setRankings] = useState({ volunteers: [], communities: [], ngos: [] });
  const [activeBoard, setActiveBoard] = useState('volunteers'); // volunteers, communities, ngos
  const [loading, setLoading] = useState(true);

  // Global Impact Stats
  const chartData = [
    { name: 'Jan', Hours: 420, Trees: 50, Tutoring: 60 },
    { name: 'Feb', Hours: 680, Trees: 90, Tutoring: 85 },
    { name: 'Mar', Hours: 950, Trees: 120, Tutoring: 110 },
    { name: 'Apr', Hours: 1400, Trees: 210, Tutoring: 170 },
    { name: 'May', Hours: 2200, Trees: 340, Tutoring: 250 },
    { name: 'Jun', Hours: 3200, Trees: 480, Tutoring: 380 }
  ];

  const badges = [
    { id: 'badge-1', name: "Community Starter", description: "Created or joined your first community.", icon: Users, color: "bg-blue-100 text-blue-800" },
    { id: 'badge-2', name: "Volunteer Hero", description: "Logged at least 12 volunteering hours.", icon: Heart, color: "bg-red-100 text-red-800" },
    { id: 'badge-3', name: "Impact Leader", description: "Logged over 50 service hours.", icon: Award, color: "bg-purple-100 text-purple-800" },
    { id: 'badge-4', name: "Green Champion", description: "Participated in tree plantation drives.", icon: Leaf, color: "bg-green-100 text-green-800" },
    { id: 'badge-5', name: "Education Mentor", description: "Taught children for over 10 hours.", icon: BookOpen, color: "bg-indigo-100 text-indigo-800" },
    { id: 'badge-6', name: "Consistency Star", description: "Participated in events regularly.", icon: Flame, color: "bg-orange-100 text-orange-800" }
  ];

  useEffect(() => {
    const fetchRankings = async () => {
      try {
        const data = await api.leaderboard.getRankings();
        setRankings(data);
      } catch (err) {
        console.error("Failed to load leaderboards:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRankings();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* HEADER HERO */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex p-3 bg-brand-primary/10 text-brand-primary rounded-2xl">
          <Trophy size={32} />
        </div>
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-brand-dark">Social Impact Tracker</h1>
        <p className="text-brand-dark/60 text-base leading-relaxed">
          Transparent metrics displaying our collective community accomplishments. Check global volunteering growth, discover active ranks, and look at the leaderboard.
        </p>
      </div>

      {/* CHARTS GRAPHICS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Service Hours Graph */}
        <div className="bg-brand-white p-6 rounded-2xl border border-brand-accent/60 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-serif text-lg font-bold text-brand-dark">Service Hours Logged</h3>
              <p className="text-xs text-brand-dark/45">Cumulative monthly youth contributions</p>
            </div>
            <Clock size={20} className="text-brand-primary" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis dataKey="name" stroke="#8B5E3C" fontSize={11} />
                <YAxis stroke="#8B5E3C" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#FAF7F2', borderRadius: '8px', border: '1px solid #E8DCCF' }} />
                <Line type="monotone" dataKey="Hours" stroke="#C96A28" strokeWidth={3} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Environmental & Educational Output */}
        <div className="bg-brand-white p-6 rounded-2xl border border-brand-accent/60 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-serif text-lg font-bold text-brand-dark">Tangible Impact Outputs</h3>
              <p className="text-xs text-brand-dark/45">Trees planted vs child mentoring hours</p>
            </div>
            <TrendingUp size={20} className="text-brand-primary" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" stroke="#8B5E3C" fontSize={11} />
                <YAxis stroke="#8B5E3C" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#FAF7F2', borderRadius: '8px', border: '1px solid #E8DCCF' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="Trees" fill="#8B5E3C" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Tutoring" fill="#C96A28" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* GAMIFICATION & BADGES SECTION */}
      <div className="bg-brand-white p-8 rounded-2xl border border-brand-accent/60 shadow-sm space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl md:text-3xl font-serif font-bold text-brand-dark">Gamification & Badges</h2>
          <p className="text-xs text-brand-dark/50">Level up your contribution index and earn credentials for resume inclusion.</p>
        </div>

        {/* Rank Explainer */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-center">
          <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl">
            <span className="font-serif font-bold text-orange-800 text-lg block">Bronze Tier</span>
            <span className="text-[10px] text-orange-700 mt-1 block">0 - 100 Impact Points</span>
          </div>
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
            <span className="font-serif font-bold text-slate-700 text-lg block">Silver Tier</span>
            <span className="text-[10px] text-slate-600 mt-1 block">101 - 300 Impact Points</span>
          </div>
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
            <span className="font-serif font-bold text-amber-800 text-lg block">Gold Tier</span>
            <span className="text-[10px] text-amber-700 mt-1 block">301 - 600 Impact Points</span>
          </div>
          <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl">
            <span className="font-serif font-bold text-indigo-800 text-lg block">Platinum Tier</span>
            <span className="text-[10px] text-indigo-700 mt-1 block">601+ Impact Points</span>
          </div>
        </div>

        <div className="bg-brand-bg/60 p-4 rounded-xl border border-brand-accent/50 text-xs text-center text-brand-dark/70">
          <span className="font-bold text-brand-primary uppercase tracking-wider block mb-1">Impact score formula</span>
          Impact Points = (Volunteer Hours logged &bull; 10) + (Activities Completed &bull; 20) + (Community creation/participation &bull; 50)
        </div>

        {/* Badges Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {badges.map(badge => {
            const Icon = badge.icon;
            return (
              <div key={badge.id} className="p-4 bg-brand-bg rounded-xl border border-brand-accent/50 flex flex-col items-center text-center group hover:scale-[1.03] transition-transform">
                <div className={`p-3 rounded-full ${badge.color} mb-3 group-hover:rotate-12 transition-transform`}>
                  <Icon size={20} />
                </div>
                <h4 className="font-serif font-bold text-xs text-brand-dark">{badge.name}</h4>
                <p className="text-[9px] text-brand-dark/50 mt-1.5 leading-relaxed">{badge.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* LEADERBOARDS SECTION */}
      <div className="bg-brand-white border border-brand-accent/60 rounded-2xl p-8 shadow-sm space-y-6">
        
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 border-b border-brand-accent pb-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-brand-dark flex items-center gap-2">
              🏆 Live Leaderboards
            </h2>
            <p className="text-brand-dark/50 text-xs mt-0.5">Rankings calculated dynamically based on volunteer, leader, and NGO points.</p>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => setActiveBoard('volunteers')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${activeBoard === 'volunteers' ? 'bg-brand-primary text-brand-white' : 'bg-brand-bg text-brand-dark/80'}`}
            >
              Top Volunteers
            </button>
            <button
              onClick={() => setActiveBoard('communities')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${activeBoard === 'communities' ? 'bg-brand-primary text-brand-white' : 'bg-brand-bg text-brand-dark/80'}`}
            >
              Top Communities
            </button>
            <button
              onClick={() => setActiveBoard('ngos')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${activeBoard === 'ngos' ? 'bg-brand-primary text-brand-white' : 'bg-brand-bg text-brand-dark/80'}`}
            >
              Top NGOs
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8 text-xs text-brand-dark/40">Calculating rankings...</div>
        ) : (
          <div className="overflow-x-auto">
            {activeBoard === 'volunteers' && (
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-accent text-xs font-semibold text-brand-dark/50 uppercase">
                    <th className="py-2 px-4">Rank</th>
                    <th className="py-2 px-4">Volunteer</th>
                    <th className="py-2 px-4">Hours Logged</th>
                    <th className="py-2 px-4 text-right">Impact Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-accent/30 text-xs">
                  {rankings.volunteers.map((vol, idx) => (
                    <tr key={vol.uid} className="hover:bg-brand-bg/40">
                      <td className="py-3 px-4 font-bold text-brand-dark/80">#{idx + 1}</td>
                      <td className="py-3 px-4 flex items-center gap-2">
                        <img src={vol.avatar} className="w-6 h-6 rounded-full" alt="" />
                        <div>
                          <span className="font-bold text-brand-dark block">{vol.name}</span>
                          <span className="text-[10px] text-brand-dark/40">{vol.role}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-brand-dark/70 font-semibold">{vol.volunteerHours} hrs</td>
                      <td className="py-3 px-4 text-right font-bold text-brand-primary">{vol.impactScore} pts</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeBoard === 'communities' && (
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-accent text-xs font-semibold text-brand-dark/50 uppercase">
                    <th className="py-2 px-4">Rank</th>
                    <th className="py-2 px-4">Community</th>
                    <th className="py-2 px-4">Category</th>
                    <th className="py-2 px-4 text-right">Members Count</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-accent/30 text-xs">
                  {rankings.communities.map((comm, idx) => (
                    <tr key={comm.id} className="hover:bg-brand-bg/40">
                      <td className="py-3 px-4 font-bold text-brand-dark/80">#{idx + 1}</td>
                      <td className="py-3 px-4 font-bold text-brand-dark">{comm.name}</td>
                      <td className="py-3 px-4">
                        <span className="bg-brand-bg border border-brand-accent px-2.5 py-0.5 rounded-full text-[10px] font-bold text-brand-secondary">{comm.category}</span>
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-brand-primary">{comm.membersCount} members</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeBoard === 'ngos' && (
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-accent text-xs font-semibold text-brand-dark/50 uppercase">
                    <th className="py-2 px-4">Rank</th>
                    <th className="py-2 px-4">NGO Name</th>
                    <th className="py-2 px-4">Focus Areas</th>
                    <th className="py-2 px-4 text-right">Contribution Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-accent/30 text-xs">
                  {rankings.ngos.map((ngo, idx) => (
                    <tr key={ngo.uid} className="hover:bg-brand-bg/40">
                      <td className="py-3 px-4 font-bold text-brand-dark/80">#{idx + 1}</td>
                      <td className="py-3 px-4 flex items-center gap-2">
                        <img src={ngo.avatar} className="w-6 h-6 rounded-full" alt="" />
                        <span className="font-bold text-brand-dark">{ngo.name}</span>
                      </td>
                      <td className="py-3 px-4 text-brand-dark/60 font-semibold">{ngo.skills.join(', ')}</td>
                      <td className="py-3 px-4 text-right font-bold text-brand-primary">{ngo.impactScore} pts</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

      </div>

    </div>
  );
}
