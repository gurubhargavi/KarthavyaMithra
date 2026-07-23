import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Trash2, Sparkles, ChevronRight, Zap, Users, Calendar, User, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import { processMessage, QUICK_ACTIONS } from '../services/aiService';
import ChatMessage from '../components/assistant/ChatMessage';
import ChatInput from '../components/assistant/ChatInput';
import TypingIndicator from '../components/assistant/TypingIndicator';

const now = () =>
  new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

const WELCOME = (user) => ({
  id: 'welcome',
  role: 'assistant',
  text: user
    ? `Namaste, **${user.name.split(' ')[0]}**! 🙏\n\nI'm your **KartavyaMithra Volunteer Guide** — an AI assistant that knows everything about this platform.\n\nI can help you:\n• Discover communities and activities\n• Get personalised recommendations\n• Understand how impact and ranking works\n• Navigate every feature\n\nWhat would you like to explore?`
    : `Namaste! 🙏 I'm your **KartavyaMithra Volunteer Guide**.\n\nI can help you understand the platform, find communities, discover activities, and learn how to make an impact.\n\nWhat would you like to know?`,
  time: now(),
});

export default function Assistant() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([WELCOME(user)]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [activities, setActivities] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);
  const bottomRef = useRef(null);

  // Load platform data once for recommendation context
  useEffect(() => {
    if (dataLoaded) return;
    Promise.all([api.activities.list(), api.communities.list()])
      .then(([acts, comms]) => {
        setActivities(Array.isArray(acts) ? acts : []);
        setCommunities(Array.isArray(comms) ? comms : []);
      })
      .catch(() => {})
      .finally(() => setDataLoaded(true));
  }, [dataLoaded]);

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const send = useCallback(async (text) => {
    const content = (text ?? input).trim();
    if (!content || typing) return;
    setInput('');

    const userMsg = { id: Date.now(), role: 'user', text: content, time: now() };
    setMessages((prev) => [...prev, userMsg]);
    setTyping(true);

    try {
      const response = await processMessage(content, { user, activities, communities });
      setMessages((prev) => [...prev, { id: Date.now() + 1, role: 'assistant', text: response, time: now() }]);
    } catch {
      setMessages((prev) => [...prev, { id: Date.now() + 1, role: 'assistant', text: 'Sorry, something went wrong. Please try again.', time: now() }]);
    } finally {
      setTyping(false);
    }
  }, [input, typing, user, activities, communities]);

  const clearChat = () => setMessages([WELCOME(user)]);

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col">
      <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col px-4 py-8">

       {/* ================= Header ================= */}
<motion.div
  initial={{ opacity: 0, y: -10 }}
  animate={{ opacity: 1, y: 0 }}
  className="bg-white rounded-2xl shadow-md border border-gray-200 px-6 py-4 mb-5"
>
  <div className="flex items-center justify-between">

    {/* Left */}
    <div className="flex items-center gap-4">

      {/* Back Button */}
      <button
        onClick={() => navigate("/")}
        title="Back to Home"
        className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-orange-100 transition flex items-center justify-center"
      >
        <ArrowLeft
          size={20}
          className="text-gray-700 hover:text-orange-600"
        />
      </button>

      {/* AI Logo */}
      <div className="w-12 h-12 rounded-2xl bg-[#C96A28] flex items-center justify-center shadow-md border border-[#B65A1D]">
        <Bot size={24} className="text-white" strokeWidth={2.2} />
      </div>

      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold font-serif text-gray-900">
          Volunteer{" "}
          <span className="font-bold font-serif italic text-[#C96A28]">Guide</span>
        </h1>
        <div className="flex items-center gap-2 mt-1">
          <span className="w-2 h-2 rounded-full bg-green-500"></span>
          <span className="text-sm text-gray-600">AI Assistant • Always Ready</span>
        </div>
      </div>
    </div>

    {/* Right */}
    <button
      onClick={clearChat}
      title="Clear Chat"
      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition font-medium"
    >
      <Trash2 size={16} />
      Clear Chat
    </button>

  </div>
</motion.div>


{/* ================= Quick Actions ================= */}

<div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 mb-5">

  <div className="flex items-center gap-2 mb-3">
    <Sparkles
      size={18}
      className="text-brand-primary"
    />
    <h2 className="font-semibold text-gray-800">
      Quick Actions
    </h2>
  </div>

  <div className="flex flex-wrap gap-3">
    {QUICK_ACTIONS.map((qa) => (
      <button
        key={qa.label}
        onClick={() => send(qa.prompt)}
        disabled={typing}
        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-gray-700 hover:bg-brand-primary hover:text-white hover:border-brand-primary transition duration-200 disabled:opacity-50"
      >
        <Zap size={14} />
        {qa.label}
      </button>
    ))}
  </div>

</div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 pb-4" style={{ minHeight:0 }}>
          {messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
          {typing && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="mt-4 premium-card overflow-hidden">
          <ChatInput
            value={input}
            onChange={setInput}
            onSend={() => send()}
            disabled={typing}
            placeholder="Ask me anything about KartavyaMithra…"
          />
        </div>

        {isAuthenticated && user && (
          <p className="text-center text-xs text-brand-dark/35 mt-3">
            Logged in as <span className="font-semibold">{user.name}</span> · {user.role}
          </p>
        )}
      </div>
    </div>
  );
}
