const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const logger = require('./src/utils/logger');
const AppError = require('./src/utils/AppError');
const errorHandler = require('./src/middlewares/errorHandler');
const { apiLimiter, authLimiter } = require('./src/middlewares/rateLimiter');
const { connectDb } = require('./src/config/db');

// ─── Routes ─────────────────────────────────────────────────────────────────
const authRoutes = require('./src/routes/auth');
const communityRoutes = require('./src/routes/communities');
const activityRoutes = require('./src/routes/activities');
const ngoRoutes = require('./src/routes/ngo');
const leaderboardRoutes = require('./src/routes/leaderboard');
const notificationRoutes = require('./src/routes/notifications');
const communityChatRoutes = require('./src/routes/communityChat');
const activityChatRoutes = require('./src/routes/activityChat');
const userRoutes = require('./src/routes/user');
const impactRoutes = require('./src/routes/impact');

// ─── Environment validation ─────────────────────────────────────────────────
const REQUIRED_ENV = ['JWT_SECRET'];
const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
if (missing.length > 0) {
  logger.error(`Missing required environment variables: ${missing.join(', ')}`);
  logger.warn('Using default values for development. Set these in production!');
}

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173';

// ─── Express App ────────────────────────────────────────────────────────────
const app = express();
const server = http.createServer(app);

// Socket.io
const io = new Server(server, {
  cors: {
    origin: CLIENT_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean),
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Make io accessible to routes
app.set('io', io);

// ─── Global Middleware ──────────────────────────────────────────────────────
// Security headers
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: false }));

// CORS
const allowedOrigins = CLIENT_ORIGIN.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    // Allow requests with no origin (server-to-server, curl, etc.)
    // In development, allow all origins for convenience
    if (!origin || process.env.NODE_ENV !== 'production') return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging
app.use(morgan('dev', { stream: logger.stream }));

// Rate limiting
app.use('/api', apiLimiter);
app.use('/api/auth', authLimiter);

// ─── Route Registration ─────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/communities', communityRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/user', userRoutes);
app.use('/api/impact', impactRoutes);
app.use('/api', communityChatRoutes);
app.use('/api', activityChatRoutes);
app.use('/api/ngo', ngoRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/notifications', notificationRoutes);

// ─── Socket.io Handlers ─────────────────────────────────────────────────────
const setupSocketHandlers = require('./src/socket/handlers');
setupSocketHandlers(io);

// ─── Health Check Endpoint ──────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    databaseMode: require('./src/config/db').isFirebase ? require('./src/config/db').isFirebase() ? 'firebase' : 'mongodb' : 'mongodb',
  });
});

// ─── 404 Handler ────────────────────────────────────────────────────────────
app.use((req, res, next) => {
  next(AppError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
});

// ─── Global Error Handler ───────────────────────────────────────────────────
app.use(errorHandler);

// ─── Crash visibility ───────────────────────────────────────────────────────
process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Rejection:', reason);
});

// ─── Start Server ───────────────────────────────────────────────────────────
const startServer = async () => {
  try {
    await connectDb();
    server.listen(PORT, () => {
      logger.info(`===================================================`);
      logger.info(` KartavyaMithra Backend Server running on port ${PORT}`);
      logger.info(` Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`===================================================`);
    });
  } catch (err) {
    logger.error('Failed to start server:', err);
    process.exit(1);
  }
};

startServer();

server.on('error', (err) => {
  logger.error('Server listen error:', err);
});
