import React from 'react';
import CommunityCard from './CommunityCard';

import { communityImages as sampleImages, sampleCommunities } from '../data/sampleCommunities';

export default function CommunityGrid({
  loading,
  communities,
  isAuthenticated,
  user,
  onJoin,
  onChat,
  onCreateCommunity,
}) {
  const hasCommunities = Array.isArray(communities) && communities.length > 0;

  const displayCommunities = hasCommunities ? communities : sampleCommunities;

  const resolved = displayCommunities
    .slice(0, 5)
    .map((c, index) => {
      const isJoined = !!(user?.uid && Array.isArray(c.members) && c.members.includes(user.uid));
      return {
        ...c,
        isJoined,
        image: c.image || sampleImages[index % sampleImages.length],
      };
    });

  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="bg-brand-accent/20 rounded-2xl h-[460px] animate-pulse" />
        ))}
      </div>
    );
  }

  if (!hasCommunities) {
    return (
      <div className="text-center py-16 bg-brand-accent/10 rounded-2xl">
        <div className="text-6xl mb-4">🔍</div>
        <p className="text-brand-dark/60">No communities available yet</p>
        {isAuthenticated && (
          <button
            onClick={onCreateCommunity}
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-primary text-brand-white font-semibold hover:bg-brand-primary/90"
          >
            Create Community
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {resolved.map((community, index) => (
        <CommunityCard
          key={community.id || `${community.name}-${index}`}
          community={community}
          image={community.image}
          onJoin={onJoin}
          onChat={onChat}
        />
      ))}
    </div>
  );
}

