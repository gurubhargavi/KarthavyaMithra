const dbApi = require('../config/db');

const sanitizeUser = (user) => {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
};

const listCommunityMessages = async (req, res) => {
  try {
    const community = await dbApi.getDocument('communities', req.params.id);
    if (!community) return res.status(404).json({ error: 'Community not found' });

    const discussions = Array.isArray(community.discussions) ? community.discussions : [];

    // Normalize shape to {id, userId, userName, content, createdAt}
    const messages = discussions
      .slice()
      .sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0))
      .map((d) => ({
        id: d.id,
        userId: d.userId,
        userName: d.userName,
        userAvatar: d.userAvatar,
        content: d.content,
        createdAt: d.createdAt,
      }));

    return res.json({ messages });
  } catch (err) {
    console.error('listCommunityMessages error:', err);
    return res.status(500).json({ error: 'Failed to load messages' });
  }
};

const postCommunityMessage = async (req, res) => {
  try {
    const community = await dbApi.getDocument('communities', req.params.id);
    if (!community) return res.status(404).json({ error: 'Community not found' });

    const { content } = req.body;
    if (!content || !String(content).trim()) {
      return res.status(400).json({ error: 'Message content is required' });
    }

    const discussion = {
      id: `dsc-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      userId: req.user.uid,
      userName: req.user.name,
      userAvatar: req.user.avatar,
      content: String(content).trim(),
      createdAt: new Date().toISOString(),
    };

    const updated = {
      ...(community || {}),
      discussions: [...(community.discussions || []), discussion],
    };

    await dbApi.updateDocument('communities', community.id, { discussions: updated.discussions });
    return res.status(201).json(discussion);
  } catch (err) {
    console.error('postCommunityMessage error:', err);
    return res.status(500).json({ error: 'Failed to send message' });
  }
};

const listActivityMessages = async (req, res) => {
  try {
    const activity = await dbApi.getDocument('activities', req.params.id);
    if (!activity) return res.status(404).json({ error: 'Activity not found' });

    const messages = Array.isArray(activity.messages) ? activity.messages : [];

    const normalized = messages
      .slice()
      .sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0))
      .map((m) => ({
        id: m.id,
        userId: m.userId,
        userName: m.userName,
        content: m.content,
        createdAt: m.createdAt,
      }));

    return res.json({ messages: normalized });
  } catch (err) {
    console.error('listActivityMessages error:', err);
    return res.status(500).json({ error: 'Failed to load messages' });
  }
};

const postActivityMessage = async (req, res) => {
  try {
    const activity = await dbApi.getDocument('activities', req.params.id);
    if (!activity) return res.status(404).json({ error: 'Activity not found' });

    const { content } = req.body;
    if (!content || !String(content).trim()) {
      return res.status(400).json({ error: 'Message content is required' });
    }

    const msg = {
      id: `msg-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      userId: req.user.uid,
      userName: req.user.name,
      userAvatar: req.user.avatar,
      content: String(content).trim(),
      createdAt: new Date().toISOString(),
    };

    const nextMessages = [...(activity.messages || []), msg];
    await dbApi.updateDocument('activities', activity.id, { messages: nextMessages });

    return res.status(201).json(msg);
  } catch (err) {
    console.error('postActivityMessage error:', err);
    return res.status(500).json({ error: 'Failed to send message' });
  }
};

module.exports = {
  listCommunityMessages,
  postCommunityMessage,
  listActivityMessages,
  postActivityMessage,
};

