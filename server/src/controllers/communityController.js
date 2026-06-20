const dbApi = require('../config/db');

const sanitizeUser = (user) => {
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  return safeUser;
};

const getProfiles = (users, ids) => {
  return users.filter((user) => ids.includes(user.uid)).map((user) => sanitizeUser(user));
};

const listCommunities = async (req, res) => {
  const { category, search } = req.query;
  const communities = await dbApi.getCollection('communities');
  const normalizedSearch = search ? search.toLowerCase() : '';

  const filtered = communities
    .filter((community) => {
      if (category && community.category !== category) return false;
      if (normalizedSearch) {
        const subject = `${community.name} ${community.description} ${community.category}`.toLowerCase();
        return subject.includes(normalizedSearch);
      }
      return true;
    })
    .map((community) => ({
      ...community,
      membersCount: (community.members || []).length,
      members: community.members || []
    }));

  return res.json(filtered);
};

const getCommunityById = async (req, res) => {
  const community = await dbApi.getDocument('communities', req.params.id);
  if (!community) {
    return res.status(404).json({ error: 'Community not found' });
  }

  const users = await dbApi.getCollection('users');
  const activities = await dbApi.getCollection('activities');
  const memberProfiles = getProfiles(users, community.members || []);
  const relatedActivities = activities
    .filter((activity) => activity.communityId === community.id)
    .map((activity) => ({
      ...activity,
      participants: activity.participants || []
    }));

  return res.json({
    ...community,
    membersCount: (community.members || []).length,
    memberProfiles,
    activities: relatedActivities
  });
};

const createCommunity = async (req, res) => {
  const { name, description, category, bannerUrl } = req.body;
  if (!name || !description || !category) {
    return res.status(400).json({ error: 'Name, description, and category are required' });
  }

  const community = {
    id: `community-${Date.now()}`,
    name,
    description,
    category,
    bannerUrl: bannerUrl || 'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?w=900',
    createdBy: req.user.uid,
    membersCount: 1,
    members: [req.user.uid],
    leaders: [req.user.uid],
    discussions: [],
    createdAt: new Date().toISOString()
  };

  const created = await dbApi.addDocument('communities', community);
  return res.status(201).json(created);
};

const joinCommunity = async (req, res) => {
  const community = await dbApi.getDocument('communities', req.params.id);
  if (!community) {
    return res.status(404).json({ error: 'Community not found' });
  }

  const members = new Set(community.members || []);
  if (members.has(req.user.uid)) {
    return res.status(400).json({ error: 'Already a member' });
  }
  members.add(req.user.uid);

  const updated = await dbApi.updateDocument('communities', community.id, {
    members: Array.from(members),
    membersCount: members.size
  });

  return res.json(updated);
};

const leaveCommunity = async (req, res) => {
  const community = await dbApi.getDocument('communities', req.params.id);
  if (!community) {
    return res.status(404).json({ error: 'Community not found' });
  }

  const members = new Set(community.members || []);
  if (!members.has(req.user.uid)) {
    return res.status(400).json({ error: 'Not a member of this community' });
  }
  members.delete(req.user.uid);

  const leaders = (community.leaders || []).filter((uid) => uid !== req.user.uid);
  const updated = await dbApi.updateDocument('communities', community.id, {
    members: Array.from(members),
    membersCount: members.size,
    leaders
  });

  return res.json(updated);
};

const postDiscussion = async (req, res) => {
  const community = await dbApi.getDocument('communities', req.params.id);
  if (!community) {
    return res.status(404).json({ error: 'Community not found' });
  }

  const { content } = req.body;
  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Discussion content is required' });
  }

  const discussion = {
    id: `dsc-${Date.now()}`,
    userId: req.user.uid,
    userName: req.user.name,
    userAvatar: req.user.avatar,
    content: content.trim(),
    createdAt: new Date().toISOString()
  };

  const discussions = [...(community.discussions || []), discussion];
  const updated = await dbApi.updateDocument('communities', community.id, { discussions });
  return res.status(201).json(discussion);
};

module.exports = {
  listCommunities,
  getCommunityById,
  createCommunity,
  joinCommunity,
  leaveCommunity,
  postDiscussion
};
