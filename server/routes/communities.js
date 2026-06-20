const express = require('express');
const router = express.Router();
const dbApi = require('../config/db');
const { authenticate } = require('../middleware/auth');

// GET ALL COMMUNITIES (WITH FILTER & SEARCH)
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    let communities = await dbApi.getCollection('communities');

    if (category) {
      communities = communities.filter(c => c.category.toLowerCase() === category.toLowerCase());
    }

    if (search) {
      const q = search.toLowerCase();
      communities = communities.filter(c => 
        c.name.toLowerCase().includes(q) || 
        c.description.toLowerCase().includes(q)
      );
    }

    res.json(communities);
  } catch (err) {
    console.error('Fetch communities error:', err);
    res.status(500).json({ error: 'Failed to retrieve communities' });
  }
});

// GET SINGLE COMMUNITY DETAILS (WITH ENRICHED MEMBERS AND ACTIVITIES)
router.get('/:id', async (req, res) => {
  try {
    const community = await dbApi.getDocument('communities', req.params.id);
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    // Load member profiles
    const allUsers = await dbApi.getCollection('users');
    const memberProfiles = allUsers
      .filter(u => community.members.includes(u.uid))
      .map(u => {
        const profile = { ...u };
        delete profile.passwordHash;
        return profile;
      });

    // Load community activities
    const allActivities = await dbApi.getCollection('activities');
    const communityActivities = allActivities.filter(act => 
      act.organizerId === community.createdBy || 
      community.leaders.includes(act.organizerId)
    );

    res.json({
      ...community,
      memberProfiles,
      activities: communityActivities
    });
  } catch (err) {
    console.error('Fetch community details error:', err);
    res.status(500).json({ error: 'Failed to retrieve community details' });
  }
});

// CREATE COMMUNITY (Authenticated users)
router.post('/', authenticate, async (req, res) => {
  const { name, description, category, bannerUrl } = req.body;

  if (!name || !description || !category) {
    return res.status(400).json({ error: 'Name, description, and category are required' });
  }

  try {
    const communities = await dbApi.getCollection('communities');
    const duplicate = communities.find(c => c.name.toLowerCase() === name.toLowerCase());
    if (duplicate) {
      return res.status(400).json({ error: 'A community with this name already exists' });
    }

    const newCommunity = {
      name,
      description,
      category,
      bannerUrl: bannerUrl || 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=600',
      createdBy: req.user.uid,
      membersCount: 1,
      members: [req.user.uid],
      leaders: [req.user.uid],
      createdAt: new Date().toISOString()
    };

    const savedCommunity = await dbApi.addDocument('communities', newCommunity);

    // If creator role was a regular user, elevate their rank or role in user profile
    if (req.user.role === 'User') {
      await dbApi.updateDocument('users', req.user.uid, {
        role: 'Community Leader',
        impactScore: req.user.impactScore + 50 // E.g. 50 bonus score for starting a community!
      });
    } else {
      await dbApi.updateDocument('users', req.user.uid, {
        impactScore: req.user.impactScore + 50
      });
    }

    // Add a system notification
    await dbApi.addDocument('notifications', {
      recipientId: req.user.uid,
      title: 'Community Created! 🎊',
      message: `You successfully launched the '${name}' community. Invite others to start making an impact!`,
      type: 'achievement',
      read: false,
      createdAt: new Date().toISOString()
    });

    res.status(201).json(savedCommunity);
  } catch (err) {
    console.error('Create community error:', err);
    res.status(500).json({ error: 'Failed to create community' });
  }
});

// JOIN COMMUNITY
router.post('/:id/join', authenticate, async (req, res) => {
  try {
    const community = await dbApi.getDocument('communities', req.params.id);
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    if (community.members.includes(req.user.uid)) {
      return res.status(400).json({ error: 'Already a member of this community' });
    }

    const updatedMembers = [...community.members, req.user.uid];
    
    await dbApi.updateDocument('communities', req.params.id, {
      members: updatedMembers,
      membersCount: updatedMembers.length
    });

    // Update user stats
    await dbApi.updateDocument('users', req.user.uid, {
      impactScore: req.user.impactScore + 10 // 10 score points for joining a community
    });

    res.json({ message: 'Joined community successfully', members: updatedMembers });
  } catch (err) {
    console.error('Join community error:', err);
    res.status(500).json({ error: 'Failed to join community' });
  }
});

// LEAVE COMMUNITY
router.post('/:id/leave', authenticate, async (req, res) => {
  try {
    const community = await dbApi.getDocument('communities', req.params.id);
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    if (!community.members.includes(req.user.uid)) {
      return res.status(400).json({ error: 'You are not a member of this community' });
    }

    if (community.leaders.includes(req.user.uid) && community.leaders.length === 1) {
      return res.status(400).json({ error: 'You are the sole leader. Appoint another leader before leaving.' });
    }

    const updatedMembers = community.members.filter(uid => uid !== req.user.uid);
    const updatedLeaders = community.leaders.filter(uid => uid !== req.user.uid);

    await dbApi.updateDocument('communities', req.params.id, {
      members: updatedMembers,
      leaders: updatedLeaders,
      membersCount: updatedMembers.length
    });

    // Deduct joining points
    await dbApi.updateDocument('users', req.user.uid, {
      impactScore: Math.max(0, req.user.impactScore - 10)
    });

    res.json({ message: 'Left community successfully', members: updatedMembers });
  } catch (err) {
    console.error('Leave community error:', err);
    res.status(500).json({ error: 'Failed to leave community' });
  }
});

// POST COMMUNITY DISCUSSION COMMENT
router.post('/:id/discussions', authenticate, async (req, res) => {
  const { content } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Discussion content cannot be empty' });
  }

  try {
    const community = await dbApi.getDocument('communities', req.params.id);
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    if (!community.members.includes(req.user.uid)) {
      return res.status(403).json({ error: 'Must join community before posting in discussions' });
    }

    const discussions = community.discussions || [];
    const newComment = {
      id: `dsc-${Date.now()}`,
      userId: req.user.uid,
      userName: req.user.name,
      userAvatar: req.user.avatar,
      content: content.trim(),
      createdAt: new Date().toISOString()
    };

    discussions.push(newComment);

    await dbApi.updateDocument('communities', req.params.id, { discussions });

    // Send notifications to other members of the community
    const otherMembers = community.members.filter(uid => uid !== req.user.uid);
    for (const memberUid of otherMembers) {
      await dbApi.addDocument('notifications', {
        recipientId: memberUid,
        title: `New post in ${community.name} 💬`,
        message: `${req.user.name}: "${content.substring(0, 40)}${content.length > 40 ? '...' : ''}"`,
        type: 'new_event',
        read: false,
        createdAt: new Date().toISOString()
      });
    }

    res.status(201).json(newComment);
  } catch (err) {
    console.error('Post discussion error:', err);
    res.status(500).json({ error: 'Failed to post comment' });
  }
});

module.exports = router;
