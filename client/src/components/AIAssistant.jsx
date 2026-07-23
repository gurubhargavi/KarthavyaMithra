/**
 * AIAssistant — KartavyaMithra Volunteer Guide
 *
 * Rule-based intelligent assistant. Architecture is future-ready:
 * swap `getRuleBasedResponse()` for a Gemini/OpenAI API call and nothing else changes.
 */
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Bot, User, Sparkles, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// ─── Knowledge Base ────────────────────────────────────────────────────────────

const APP_INFO = {
  name: 'KartavyaMithra',
  tagline: 'Youth Social Impact Platform',
  description:
    'KartavyaMithra connects young volunteers with NGOs, communities, and social-impact activities across India. You can join communities, participate in activities, earn impact points, and track your volunteer journey.',
};

const QUICK_PROMPTS = [
  'What is KartavyaMithra?',
  'How do I join a community?',
  'How do I find activities?',
  'How do I earn impact points?',
  'How do I update my profile?',
  'Show me recommendations',
];

const CATEGORY_MAP = {
  'tree plantation': 'Tree Plantation',
  'blood donation': 'Blood Donation',
  'clean': 'Community Clean-up',
  'teach': 'Teaching Children',
  'awareness': 'Awareness Campaigns',
  'skill': 'Skill Workshops',
  'fitness': 'Fitness Groups',
  'ngo': 'NGO Programs',
  'education': 'Teaching Children',
  'environment': 'Tree Plantation',
  'health': 'Blood Donation',
};

// ─── Rule-based response engine ────────────────────────────────────────────────

function getRuleBasedResponse(input, user, activities, communities) {
  const msg = input.toLowerCase().trim();

  // Greetings
  if (/^(hi|hello|hey|namaste|hola|good\s*(morning|evening|afternoon))/.test(msg)) {
    return user
      ? `Namaste, ${user.name.split(' ')[0]}! 🙏 I'm your KartavyaMithra volunteer guide. How can I help you today?\n\nYou can ask me about communities, activities, your impact score, or how to navigate the platform.`
      : `Namaste! 🙏 I'm your KartavyaMithra volunteer guide. I can help you discover communities, find activities, and understand how the platform works. What would you like to know?`;
  }

  // What is KartavyaMithra
  if (/(what is|about|explain|tell me about|kartavya)/i.test(msg)) {
    return `**${APP_INFO.name}** is a ${APP_INFO.tagline}.\n\n${APP_INFO.description}\n\n✨ Key features:\n• Join and create communities\n• Participate in volunteer activities\n• Earn impact points and badges\n• Track volunteer hours\n• Chat with community members\n• View your personal Dashboard`;
  }

  // How platform works
  if (/(how.*work|how.*use|get started|platform)/i.test(msg)) {
    return `Here's how KartavyaMithra works:\n\n1️⃣ **Register** — Create your account with your skills and interests\n2️⃣ **Explore Communities** — Browse communities by category and join ones that match your passion\n3️⃣ **Find Activities** — Discover volunteer activities nearby and register\n4️⃣ **Earn Impact** — Complete activities to earn volunteer hours and impact points\n5️⃣ **Level Up** — Progress from Bronze → Silver → Gold → Platinum rank\n\nNeed help with any specific step?`;
  }

  // Join community
  if (/(join.*communit|how.*communit|communit.*join)/i.test(msg)) {
    return `To join a community:\n\n1. Go to the **Communities** page from the navbar\n2. Browse or search by category (Education, Environment, Health, etc.)\n3. Click **Join** on any community card\n4. You'll immediately become a member and can access the community chat\n\n💡 Tip: Check your Dashboard to see your joined communities!`;
  }

  // Leave community
  if (/(leave.*communit|exit.*communit)/i.test(msg)) {
    return `To leave a community:\n\n1. Go to the **Communities** page\n2. Find the community you're in (Join button shows as **Leave**)\n3. Click **Leave** to remove yourself\n\nNote: If you're the last leader, consider assigning someone else first.`;
  }

  // Find/join activities
  if (/(find.*activit|activit.*find|join.*activit|how.*activit)/i.test(msg)) {
    const upcoming = Array.isArray(activities) ? activities.filter(a => a.status === 'upcoming').slice(0, 3) : [];
    const actList = upcoming.length
      ? '\n\n🔥 Upcoming activities right now:\n' + upcoming.map(a => `• **${a.title}** — ${a.location}`).join('\n')
      : '';
    return `To find and join activities:\n\n1. Go to the **Activities** page\n2. Filter by category, location, or search by keyword\n3. Click **Join Activity** to register\n4. You'll be added to the participants list${actList}\n\nVisit the Activities page to see all available opportunities!`;
  }

  // Impact / points
  if (/(impact|points|score|earn|reward|badge)/i.test(msg)) {
    const score = user?.impactScore ?? 0;
    const hours = user?.volunteerHours ?? 0;
    return user
      ? `Your current stats:\n\n🏆 **Impact Score:** ${score} points\n⏰ **Volunteer Hours:** ${hours} hours\n🎖️ **Rank:** ${user.rank || 'Silver'}\n\nHow to earn more:\n• Join and complete activities (+10 pts per hour)\n• Tree plantation: +3 pts per tree\n• Teaching: +5 pts per hour\n\nProgress to the next rank by completing more activities!`
      : `Impact points are earned by:\n\n• Completing volunteer activities\n• Tree plantation (+3 pts per tree)\n• Teaching sessions (+5 pts per hour)\n• General activities (+10 pts per hour)\n\nRanks: Bronze → Silver → Gold → Platinum\n\nLogin to track your personal impact score!`;
  }

  // Profile update
  if (/(update.*profile|edit.*profile|change.*profile|profile.*update)/i.test(msg)) {
    return `To update your profile:\n\n1. Click your **avatar** in the top-right navbar\n2. Select **Profile** from the dropdown\n3. Edit your name, bio, skills, interests, or avatar\n4. Click **Save Changes**\n\n💡 Keeping your skills and interests updated helps us recommend better activities for you!`;
  }

  // Dashboard
  if (/(dashboard|my stats|my activit|my communit)/i.test(msg)) {
    return `Your **Dashboard** shows:\n\n📊 Volunteer hours & impact score\n🎯 Activities joined and completed\n🤝 Your communities\n📅 Upcoming events\n🏆 Badges and achievements\n📈 Monthly progress charts\n\nAccess it via the **Dashboard** link in the navbar (visible after login).`;
  }

  // Contact NGO
  if (/(contact.*ngo|ngo.*contact|reach.*ngo|ngos?)/i.test(msg)) {
    return `To connect with NGOs on KartavyaMithra:\n\n1. Browse communities — many are run by NGOs\n2. Join the community and use the **Chat** feature to message members\n3. Participate in NGO-organized activities to build a relationship\n\n🔍 Look for communities with the **NGO Programs** category for direct NGO involvement.`;
  }

  // Navigation help
  if (/(where|navigate|go to|find.*page|how.*navigate)/i.test(msg)) {
    return `Here's your navigation guide:\n\n🏠 **Home** — Overview of the platform\n🤝 **Communities** — Browse and join communities\n🎯 **Activities** — Find volunteer activities\n📊 **Dashboard** — Your personal stats (login required)\n👤 **Profile** — Edit your info\n📈 **Impact** — Platform-wide impact stats\n\nAll links are in the top navigation bar!`;
  }

  // Recommendations
  if (/(recommend|suggest|what should|good for me|best for)/i.test(msg)) {
    if (!user) {
      return `To get personalized recommendations, please **login** first so I can match activities to your skills and interests!\n\nOnce logged in, ask me again and I'll suggest communities and activities tailored to you.`;
    }
    const interests = user.interests || [];
    const skills = user.skills || [];

    const matchedActivities = Array.isArray(activities)
      ? activities.filter(a => a.status === 'upcoming' && (interests.includes(a.category) || skills.some(s => a.title?.toLowerCase().includes(s.toLowerCase()))))
          .slice(0, 3)
      : [];

    const matchedCommunities = Array.isArray(communities)
      ? communities.filter(c => interests.some(i => c.category?.toLowerCase().includes(i.toLowerCase())))
          .slice(0, 3)
      : [];

    let response = `Hi ${user.name.split(' ')[0]}! Based on your interests (${interests.join(', ') || 'not set yet'}) and skills (${skills.join(', ') || 'not set yet'}):\n\n`;

    if (matchedActivities.length) {
      response += `🎯 **Recommended Activities:**\n${matchedActivities.map(a => `• ${a.title} — ${a.location}`).join('\n')}\n\n`;
    }
    if (matchedCommunities.length) {
      response += `🤝 **Recommended Communities:**\n${matchedCommunities.map(c => `• ${c.name} (${c.category})`).join('\n')}\n\n`;
    }
    if (!matchedActivities.length && !matchedCommunities.length) {
      response += `I couldn't find specific matches yet. Try updating your **skills and interests** in your Profile for better recommendations!\n\n`;
    }

    response += `💡 Visit the Activities or Communities pages to explore more!`;
    return response;
  }

  // Volunteer hours
  if (/(hours|volunteer hours|time)/i.test(msg)) {
    return user
      ? `You've logged **${user.volunteerHours || 0} volunteer hours** so far! 🕐\n\nHours are added when an NGO or organizer marks an activity as **Completed**. Each activity logs the teaching or participation hours.`
      : `Volunteer hours are tracked automatically when you participate in activities and the organizer marks them complete.\n\nLogin to see your personal volunteer hours!`;
  }

  // Badges
  if (/(badge|achievement|award|earn badge)/i.test(msg)) {
    const earned = user?.badges?.length ?? 0;
    return user
      ? `You have **${earned} badge${earned !== 1 ? 's' : ''}** so far!\n\nEarn more by:\n🌲 Planting trees → Tree Champion\n📚 Teaching hours → Education Mentor\n🤝 Creating communities → Community Builder\n⭐ High impact score → Impact Leader\n❤️ Blood donations → Blood Hero\n✨ Weekly streaks → Consistency Star`
      : `Badges are special achievements earned by completing milestones:\n\n• Tree Champion — Plant 50+ trees\n• Education Mentor — 100+ teaching hours\n• Community Builder — Create 3+ communities\n• And more!\n\nLogin and start your journey to earn badges!`;
  }

  // Default fallback
  return `I can help you with:\n\n• 🏠 **About KartavyaMithra** — How the platform works\n• 🤝 **Communities** — How to join, leave, or create\n• 🎯 **Activities** — How to find and participate\n• 📊 **Impact & Points** — How scoring works\n• 👤 **Profile** — How to update your info\n• 💡 **Recommendations** — Personalized suggestions\n• 🧭 **Navigation** — Where to find things\n\nWhat would you like to know?`;
}

// ─── Component ──────────────────────────────────────────────────────────────────

export default function AIAssistant({ activities = [], communities = [] }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      text: user
        ? `Namaste, ${user.name.split(' ')[0]}! 🙏 I'm your KartavyaMithra volunteer guide. Ask me anything about the platform, communities, activities, or your impact journey!`
        : `Namaste! 🙏 I'm your KartavyaMithra volunteer guide. I can help you learn about the platform, find communities and activities, and guide your volunteer journey. What would you like to know?`,
    },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  const sendMessage = async (text) => {
    const userText = (text || input).trim();
    if (!userText) return;
    setInput('');

    const userMsg = { id: Date.now(), role: 'user', text: userText };
    setMessages(prev => [...prev, userMsg]);
    setTyping(true);

    // Simulate a brief "thinking" delay for natural feel
    await new Promise(r => setTimeout(r, 420));

    // Future: replace this block with Gemini/OpenAI API call
    const response = getRuleBasedResponse(userText, user, activities, communities);

    setMessages(prev => [...prev, { id: Date.now() + 1, role: 'assistant', text: response }]);
    setTyping(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  // Format assistant text — bold **text** and newlines
  const formatText = (text) => {
    return text.split('\n').map((line, i) => {
      const parts = line.split(/\*\*(.*?)\*\*/g);
      return (
        <span key={i}>
          {parts.map((part, j) => j % 2 === 1 ? <strong key={j}>{part}</strong> : part)}
          {i < text.split('\n').length - 1 && <br />}
        </span>
      );
    });
  };

  return (
    <>
      {/* Floating trigger button */}
      <motion.button
        // Toggle from the launcher itself so users can both open and close the assistant.
        onClick={() => setOpen(currentlyOpen => !currentlyOpen)}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        aria-label={open ? 'Close AI Assistant' : 'Open AI Assistant'}
        aria-expanded={open}
        // Keep the launcher visible and above the panel while it is open so it remains a toggle.
        className="fixed bottom-6 right-6 z-[60] w-10 h-10 rounded-2xl bg-[#C96A28] text-white shadow-md border border-[#B65A1D] flex items-center justify-center"
      >
        <Bot size={22} strokeWidth={2.2} />
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white" />
      </motion.button>

      {/* Chat window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            // Leave room for the always-available floating launcher beneath the panel.
            className="fixed bottom-20 right-6 z-50 w-[380px] max-w-[calc(100vw-24px)] bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden"
            style={{ height: '570px' }}
          >
            {/* Header */}
            {/* Header */}
<div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-[#C96A28] to-[#B65A1D] border-b border-[#A8561E] shadow-md">

  <div className="flex items-center gap-3">

    {/* AI Icon */}
    <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/20 shadow-md flex items-center justify-center flex-shrink-0">
      <Bot
        size={24}
        className="text-white"
        strokeWidth={2.4}
      />
    </div>

    {/* Title */}
    <div>

      <h2 className="text-2xl font-serif font-semibold leading-none tracking-wide">

        <span className="text-white">
          Volunteer
        </span>

        <span className="ml-2 italic font-bold text-[#FFE7D1]">
          Guide
        </span>

      </h2>

      <p className="text-white/90 text-xs mt-1">
        KartavyaMithra AI Assistant
      </p>

      <div className="flex items-center gap-2 mt-1">

        <span className="w-2 h-2 rounded-full bg-green-400"></span>

        <span className="text-[11px] text-white/80">
          Online • Rule-based AI
        </span>

      </div>

    </div>

  </div>

  {/* Close Button */}
  <button
    onClick={() => setOpen(false)}
    aria-label="Close assistant"
    className="w-9 h-9 rounded-xl flex items-center justify-center text-white hover:bg-white/15 transition-all duration-200"
  >
    <X size={18} />
  </button>

</div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#FAF7F2]">
              {messages.map(msg => (
                <div key={msg.id} className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold ${msg.role === 'assistant' ? 'bg-brand-primary text-white' : 'bg-gray-300 text-brand-dark'}`}>
                    {msg.role === 'assistant' ? <Bot size={14} /> : <User size={14} />}
                  </div>
                  <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${msg.role === 'assistant' ? 'bg-white border border-gray-200 text-gray-800 shadow-sm rounded-tl-none' : 'rounded-tr-none'}`} style={msg.role !== 'assistant' ? { backgroundColor: '#FFF0E5', color: '#111827' } : {}}>
                    {formatText(msg.text)}
                  </div>
                </div>
              ))}

              {typing && (
                <div className="flex gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-brand-primary flex items-center justify-center flex-shrink-0">
                    <Bot size={14} className="text-white" />
                  </div>
                  <div className="bg-white border border-gray-300 rounded-2xl rounded-tl-none px-4 py-3 flex gap-1.5 items-center">
                    {[0,1,2].map(i => (
                      <span key={i} className="w-2 h-2 rounded-full bg-brand-primary inline-block animate-bounce" style={{ animationDelay: `${i * 0.15}s`, opacity: i === 0 ? 0.6 : i === 1 ? 0.8 : 1 }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick prompts */}
            <div className="px-3 py-2 border-t border-gray-300 bg-white flex gap-2 overflow-x-auto scrollbar-hide">
              {QUICK_PROMPTS.slice(0, 4).map(prompt => (
                <button key={prompt} onClick={() => sendMessage(prompt)}
                  className="flex-shrink-0 text-[11px] font-medium px-3 py-1.5 rounded-full bg-gray-100 text-brand-dark hover:bg-brand-primary hover:text-white transition whitespace-nowrap border border-gray-300">
                  {prompt}
                </button>
              ))}
            </div>
    {/* ================= Input ================= */}
<div className="px-4 py-4 border-t border-gray-200 bg-white flex items-end gap-3">
  <textarea
    ref={inputRef}
    value={input}
    onChange={(e) => setInput(e.target.value)}
    onKeyDown={handleKeyDown}
    placeholder="Ask me anything about KartavyaMithra..."
    rows={1}
    // Explicit colors prevent inherited text styles from changing the typed text or placeholder.
    className="ai-assistant-textarea flex-1 resize-none rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#111827] placeholder:text-[#9CA3AF] outline-none transition focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 max-h-28 overflow-y-auto"
    style={{
      color: "#111827",
      WebkitTextFillColor: "#111827",
      caretColor: "#C96A28",
    }}
  />

  <button
    onClick={() => sendMessage()}
    disabled={!input.trim() || typing}
    className="w-12 h-12 rounded-2xl bg-brand-primary text-white flex items-center justify-center shadow-md hover:bg-[#B65A1D] hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
  >
    <Send size={18} strokeWidth={2.5} />
  </button>
</div>
            </motion.div>
          )}
        </AnimatePresence>
    </>
  );
}
