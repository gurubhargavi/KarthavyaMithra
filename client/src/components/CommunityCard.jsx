import React from 'react';
import { Users, MapPin, Calendar, MessageCircle, Shield, Briefcase, BookOpen, Heart, Zap, Leaf, Smile, Globe } from 'lucide-react';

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

const getInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] || '';
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] || '' : '';
  return (first + last).toUpperCase() || '?';
};

const Avatar = ({ name, avatar, size = 28, ring = true }) => {
  const initials = getInitials(name);
  const style = { width: size, height: size };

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

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export default function CommunityCard({ community, image, onJoin, onChat }) {
  const isJoined = !!community?.isJoined;
  const leaderName = community?.leader?.name || 'Community Leader';
  const membersCount = community?.members?.length || 0;

  return (
    <div className="bg-brand-white rounded-2xl shadow-md hover:shadow-xl border border-brand-accent/20 overflow-hidden transition-all duration-200 hover:-translate-y-1">
      <div className="h-[220px] w-full bg-brand-accent/10">
        <img
          src={image}
          alt={community?.name || 'Community'}
          className="w-full h-full object-cover rounded-t-2xl"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
          }}
        />
      </div>

      <div className="p-5 flex flex-col gap-3">
        <div>
          <h3 className="text-lg font-bold font-serif text-brand-dark leading-tight">{community?.name}</h3>
          <div className="mt-2 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest bg-brand-accent/15 border border-brand-accent/25 text-brand-primary rounded-full px-3 py-1">
            {CATEGORY_ICONS[community?.category]}
            {community?.category}
          </div>
        </div>

        <p className="text-sm text-brand-dark/70 leading-relaxed line-clamp-2">{community?.description}</p>

        <div className="grid grid-cols-2 gap-3 text-xs text-brand-dark/60">
          <div className="flex items-center gap-2 bg-brand-accent/20 px-2.5 py-1 rounded-md col-span-2">
            <MapPin size={11} className="text-brand-primary/60" />
            <span className="truncate">{community?.location}</span>
          </div>
          <div className="flex items-center gap-2 bg-brand-accent/20 px-2.5 py-1 rounded-md">
            <Users size={11} className="text-brand-primary/60" />
            <span>{membersCount} Members</span>
          </div>
          <div className="flex items-center gap-2 bg-brand-accent/20 px-2.5 py-1 rounded-md">
            <Calendar size={11} className="text-brand-primary/60" />
            <span>{formatDate(community?.createdAt)}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <Avatar name={leaderName} avatar={community?.leader?.avatar} size={30} />
          <div className="min-w-0">
            <div className="text-xs text-brand-dark/50">Community Leader</div>
            <div className="text-sm font-semibold text-brand-dark truncate">{leaderName}</div>
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <button
            onClick={() => onJoin?.(community?.id, isJoined)}
            className="w-full rounded-xl px-3 py-2.5 text-sm font-semibold bg-brand-primary text-white shadow-lg hover:bg-[#B75D20] transition-all duration-300"
          >
            {isJoined ? 'Leave Community' : 'Join Community'}
          </button>


          <button
            onClick={() => onChat?.(community?.id)}
            className="w-full rounded-xl px-3 py-2.5 text-sm font-semibold bg-brand-accent/20 border border-brand-accent/30 text-brand-dark hover:bg-brand-accent/30 transition"
          >
            Community Chat
          </button>

          <button
            className="w-full rounded-xl border border-brand-accent/30 px-3 py-2.5 text-sm font-semibold text-brand-dark/80 hover:bg-brand-accent/20 hover:border-brand-primary transition"
            onClick={() => {
              // UI-only details button
            }}
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  );
}

