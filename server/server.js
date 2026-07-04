const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const authRoutes = require('./src/routes/auth');
const communityRoutes = require('./src/routes/communities');
const activityRoutes = require('./src/routes/activities');
const ngoRoutes = require('./src/routes/ngo');
const leaderboardRoutes = require('./src/routes/leaderboard');
const notificationRoutes = require('./src/routes/notifications');
const communityChatRoutes = require('./src/routes/communityChat');
const activityChatRoutes = require('./src/routes/activityChat');


const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: '*', // Allows access from any origin (e.g. Vite default http://localhost:5173)
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(morgan('dev'));

// Core Routes
app.use('/api/auth', authRoutes);
app.use('/api/communities', communityRoutes);
app.use('/api/activities', activityRoutes);

// Chat routes
app.use('/api', communityChatRoutes);
app.use('/api', activityChatRoutes);

app.use('/api/ngo', ngoRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/notifications', notificationRoutes);


// Health Check Endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    databaseMode: require('./src/config/db').isFirebase() ? 'firebase' : 'mock-local'
  });
});

// Crash visibility (prevents silent termination)
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err && err.stack ? err.stack : err);
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason && reason.stack ? reason.stack : reason);
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Express Error Handler:', err.stack);
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

const server = app.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(` KartavyaMithra Backend Server running on port ${PORT}`);
  console.log(`===================================================`);
});

server.on('error', (err) => {
  console.error('Server listen error:', err);
});

