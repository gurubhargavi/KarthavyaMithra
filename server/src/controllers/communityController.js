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
  try {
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
  } catch (err) {
    console.error('listCommunities error:', err.message);
    return res.status(500).json({ error: 'Failed to load communities' });
  }
};

const getCommunityById = async (req, res) => {
  try {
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
  } catch (err) {
    console.error('getCommunityById error:', err.message);
    return res.status(500).json({ error: 'Failed to load community' });
  }
};

const createCommunity = async (req, res) => {
  try {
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
  } catch (err) {
    console.error('createCommunity error:', err.message);
    return res.status(500).json({ error: 'Failed to create community' });
  }
};

const joinCommunity = async (req, res) => {
  try {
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
  } catch (err) {
    console.error('joinCommunity error:', err.message);
    return res.status(500).json({ error: 'Failed to join community' });
  }
};

const leaveCommunity = async (req, res) => {
  try {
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
  } catch (err) {
    console.error('leaveCommunity error:', err.message);
    return res.status(500).json({ error: 'Failed to leave community' });
  }
};

const postDiscussion = async (req, res) => {
  try {
    const community = await dbApi.getDocument('communities', req.params.id);
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    const { content } = req.body;
    if (!content || !String(content).trim()) {
      return res.status(400).json({ error: 'Discussion content is required' });
    }

    const discussion = {
      id: `dsc-${Date.now()}`,
      userId: req.user.uid,
      userName: req.user.name,
      userAvatar: req.user.avatar,
      content: String(content).trim(),
      createdAt: new Date().toISOString()
    };

    const discussions = [...(community.discussions || []), discussion];
    await dbApi.updateDocument('communities', community.id, { discussions });
    return res.status(201).json(discussion);
  } catch (err) {
    console.error('postDiscussion error:', err.message);
    return res.status(500).json({ error: 'Failed to post discussion' });
  }
};

/**
 * updateCommunity — PUT /:id
 * Updates community details. Only creator, leaders, or admin can update.
 */
const updateCommunity = async (req, res, next) => {
  try {
    const community = await dbApi.getDocument('communities', req.params.id);
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    // Authorization: only creator, leaders, or admin can update
    if (community.createdBy !== req.user.uid && !(community.leaders || []).includes(req.user.uid) && req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Not authorized to update this community' });
    }

    const { name, description, category, bannerUrl } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (description !== undefined) updates.description = description;
    if (category !== undefined) updates.category = category;
    if (bannerUrl !== undefined) updates.bannerUrl = bannerUrl;

    const updated = await dbApi.updateDocument('communities', community.id, updates);
    return res.json(updated);
  } catch (err) {
    console.error('updateCommunity error:', err.message);
    return res.status(500).json({ error: 'Failed to update community' });
  }
};

/**
 * deleteCommunity — DELETE /:id
 * Deletes a community. Only creator or admin can delete.
 */
const deleteCommunity = async (req, res, next) => {
  try {
    const community = await dbApi.getDocument('communities', req.params.id);
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    if (community.createdBy !== req.user.uid && req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Not authorized to delete this community' });
    }

    await dbApi.deleteDocument('communities', community.id);
    return res.json({ message: 'Community deleted successfully' });
  } catch (err) {
    console.error('deleteCommunity error:', err.message);
    return res.status(500).json({ error: 'Failed to delete community' });
  }
};

module.exports = {
  listCommunities,
  getCommunityById,
  createCommunity,
  updateCommunity,
  deleteCommunity,
  joinCommunity,
  leaveCommunity,
  postDiscussion
};
