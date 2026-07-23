const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middlewares/auth');
const dbApi = require('../config/db');
const logger = require('../utils/logger');

/**
 * Socket.io event handlers for real-time chat.
 * Works alongside existing REST chat endpoints without breaking them.
 */
const setupSocketHandlers = (io) => {
  // Authentication middleware for socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token) {
        // Allow connection without auth for joining rooms, but mark as anonymous
        socket.userId = null;
        socket.userName = 'Anonymous';
        return next();
      }

      const decoded = jwt.verify(token, JWT_SECRET);
      const userProfile = await dbApi.getDocument('users', decoded.uid);
      if (userProfile) {
        socket.userId = userProfile.uid;
        socket.userName = userProfile.name || 'User';
        socket.userAvatar = userProfile.avatar || '';
      } else {
        socket.userId = decoded.uid;
        socket.userName = 'User';
      }
      next();
    } catch (err) {
      logger.warn('Socket auth failed:', err.message);
      socket.userId = null;
      socket.userName = 'Anonymous';
      next();
    }
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id} (user: ${socket.userName})`);

    // ─── Join a room ─────────────────────────────────────────────────
    socket.on('join:room', (data) => {
      try {
        const { roomId, roomType } = data || {};
        if (!roomId) return;

        const fullRoomId = `${roomType || 'community'}:${roomId}`;
        socket.join(fullRoomId);
        logger.debug(`Socket ${socket.id} joined room ${fullRoomId}`);

        // Notify others in the room
        socket.to(fullRoomId).emit('user:joined', {
          userId: socket.userId,
          userName: socket.userName,
          timestamp: new Date().toISOString(),
        });
      } catch (err) {
        logger.error('join:room error:', err.message);
      }
    });

    // ─── Leave a room ────────────────────────────────────────────────
    socket.on('leave:room', (data) => {
      try {
        const { roomId, roomType } = data || {};
        if (!roomId) return;

        const fullRoomId = `${roomType || 'community'}:${roomId}`;
        socket.leave(fullRoomId);
        logger.debug(`Socket ${socket.id} left room ${fullRoomId}`);
      } catch (err) {
        logger.error('leave:room error:', err.message);
      }
    });

    // ─── Send a chat message ─────────────────────────────────────────
    socket.on('chat:send', async (data) => {
      try {
        const { roomId, roomType, content } = data || {};
        if (!roomId || !content || !content.trim()) return;

        const fullRoomId = `${roomType || 'community'}:${roomId}`;
        const message = {
          id: `socket-msg-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
          userId: socket.userId || 'anonymous',
          userName: socket.userName,
          userAvatar: socket.userAvatar || '',
          content: String(content).trim(),
          createdAt: new Date().toISOString(),
        };

        // Persist message to database based on room type
        try {
          if (roomType === 'activity') {
            const activity = await dbApi.getDocument('activities', roomId);
            if (activity) {
              const messages = [...(activity.messages || []), message];
              await dbApi.updateDocument('activities', roomId, { messages });
            }
          } else {
            // Default: community
            const community = await dbApi.getDocument('communities', roomId);
            if (community) {
              const discussions = [...(community.discussions || []), message];
              await dbApi.updateDocument('communities', roomId, { discussions });
            }
          }
        } catch (dbErr) {
          logger.error('Failed to persist socket message:', dbErr.message);
        }

        // Broadcast to all clients in the room (including sender)
        io.to(fullRoomId).emit('chat:message', message);
      } catch (err) {
        logger.error('chat:send error:', err.message);
      }
    });

    // ─── Typing indicator ────────────────────────────────────────────
    socket.on('chat:typing', (data) => {
      try {
        const { roomId, roomType, isTyping } = data || {};
        if (!roomId) return;

        const fullRoomId = `${roomType || 'community'}:${roomId}`;
        socket.to(fullRoomId).emit('chat:typing', {
          userId: socket.userId,
          userName: socket.userName,
          isTyping: !!isTyping,
        });
      } catch (err) {
        // silent
      }
    });

    // ─── Disconnect ──────────────────────────────────────────────────
    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });
};

module.exports = setupSocketHandlers;

