import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Send, MessageCircle, User as UserIcon, Clock } from 'lucide-react';

const formatTimestamp = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

export default function CommunityChat() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();

  const [messages, setMessages] = useState([]);
  const [composer, setComposer] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const listEndRef = useRef(null);
  const safeUser = useMemo(() => user || null, [user]);

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  const loadMessages = async () => {
    setLoading(true);
    try {
      if (!id) return;
      const res = await fetch(`${API_BASE_URL}/communities/${id}/messages`, {
        headers: {
          'Content-Type': 'application/json',
          ...(localStorage.getItem('km_token') ? { Authorization: `Bearer ${localStorage.getItem('km_token')}` } : {}),
        },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to load chat');

      setMessages(Array.isArray(data?.messages) ? data.messages : []);
    } catch (err) {
      console.error('Failed to load community chat:', err);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = async () => {
    if (!isAuthenticated) {
      alert('Please login to send messages.');
      return;
    }

    const text = composer.trim();
    if (!text) return;

    setSending(true);
    try {
      const res = await fetch(`${API_BASE_URL}/communities/${id}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('km_token')}`,
        },
        body: JSON.stringify({ content: text }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to send message');

      await loadMessages();
      setComposer('');
    } catch (e) {
      console.error('Failed to send message:', e);
      alert(e.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="space-y-6"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-brand-accent/30 border border-brand-accent/40 flex items-center justify-center">
              <MessageCircle size={20} className="text-brand-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-brand-dark">Community Chat</h1>
              <p className="text-brand-dark/60 text-sm">Send updates, ask questions, and collaborate.</p>
            </div>
          </div>
        </div>

        <div className="premium-card p-5">
          <div className="h-[60vh] overflow-y-auto pr-2">
            {loading ? (
              <div className="space-y-3">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-12 rounded-xl bg-brand-accent/20 animate-pulse" />
                ))}
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center py-12 text-brand-dark/60">
                <p className="text-3xl mb-2">💬</p>
                <p>No messages yet. Start the conversation.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((m) => {
                  const isMe = safeUser && m.userId === safeUser.uid;
                  return (
                    <div
                      key={m.id || `${m.userId}-${m.createdAt}`}
                      className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl border px-4 py-3 ${
                          isMe
                            ? 'bg-brand-primary/10 border-brand-primary/30'
                            : 'bg-brand-accent/20 border-brand-accent/30'
                        }`}
                      >
                        <div className="flex items-center gap-2 text-xs text-brand-dark/60 mb-1">
                          <span className="inline-flex items-center gap-1">
                            <UserIcon size={12} />
                            {m.userName || 'Member'}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock size={12} />
                            {formatTimestamp(m.createdAt) || '—'}
                          </span>
                        </div>
                        <div className="text-sm text-brand-dark/90 whitespace-pre-wrap">{m.content}</div>
                      </div>
                    </div>
                  );
                })}
                <div ref={listEndRef} />
              </div>
            )}
          </div>

          <div className="mt-4 flex gap-3 items-end">
            <div className="flex-1">
              <label className="block">
                <span className="text-xs font-semibold text-brand-dark/60">Message</span>
                <textarea
                  value={composer}
                  onChange={(e) => setComposer(e.target.value)}
                  rows={2}
                  placeholder="Type your message..."
                  className="mt-1 w-full rounded-xl border border-brand-accent/30 bg-brand-bg px-4 py-3 text-sm outline-none focus:border-brand-primary focus:bg-brand-white transition resize-none"
                />
              </label>
            </div>
            <button
              onClick={handleSend}
              disabled={sending || !composer.trim()}
              className="rounded-xl bg-brand-primary text-brand-white px-5 py-3 font-semibold hover:bg-brand-primary/90 transition disabled:opacity-50 flex items-center gap-2"
            >
              <Send size={18} />
              Send
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

