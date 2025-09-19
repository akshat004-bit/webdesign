require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/database');

// Import routes
const authRoutes = require('./routes/auth');
const teamsRoutes = require('./routes/teams');
const submissionsRoutes = require('./routes/submissions');
// const announcementsRoutes = require('./routes/announcements');
// const leaderboardRoutes = require('./routes/leaderboard');
// const judgeRoutes = require('./routes/judge');
// const adminRoutes = require('./routes/admin');

const app = express();
const server = http.createServer(app);
app.use(express.json());
// Initialize Socket.IO
const io = socketIo(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Connect to MongoDB
connectDB();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false, // Disable CSP for development
}));

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW) * 60 * 1000 || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX) || 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/teams', teamsRoutes);
app.use('/api/submissions', submissionsRoutes);
// app.use('/api/announcements', announcementsRoutes);
// app.use('/api/leaderboard', leaderboardRoutes);
// app.use('/api/judge', judgeRoutes);
// app.use('/api/admin', adminRoutes);

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  // Join user to their specific rooms
  socket.on('join-user-room', (userId) => {
    socket.join(`user-${userId}`);
    console.log(`User ${userId} joined their room`);
  });

  socket.on('join-team-room', (teamId) => {
    socket.join(`team-${teamId}`);
    console.log(`User joined team room: ${teamId}`);
  });

  socket.on('join-judge-room', () => {
    socket.join('judges');
    console.log('Judge joined judges room');
  });

  // Handle real-time messaging within teams
  socket.on('team-message', (data) => {
    socket.to(`team-${data.teamId}`).emit('team-message', {
      message: data.message,
      sender: data.sender,
      timestamp: new Date().toISOString()
    });
  });

  // Handle typing indicators
  socket.on('typing-start', (data) => {
    socket.to(`team-${data.teamId}`).emit('user-typing', {
      userId: data.userId,
      userName: data.userName
    });
  });

  socket.on('typing-stop', (data) => {
    socket.to(`team-${data.teamId}`).emit('user-stopped-typing', {
      userId: data.userId
    });
  });

  // Handle code collaboration
  socket.on('code-change', (data) => {
    socket.to(`team-${data.teamId}`).emit('code-change', {
      code: data.code,
      fileName: data.fileName,
      userId: data.userId,
      timestamp: new Date().toISOString()
    });
  });

  // Handle cursor position sharing
  socket.on('cursor-move', (data) => {
    socket.to(`team-${data.teamId}`).emit('cursor-move', {
      position: data.position,
      userId: data.userId,
      userName: data.userName
    });
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Make io available to routes
app.set('socketio', io);

// Global error handler
app.use((error, req, res, next) => {
  console.error('Global error handler:', error);
  
  const status = error.statusCode || 500;
  const message = error.message || 'Internal server error';
  const data = error.data;

  res.status(status).json({
    success: false,
    message,
    ...(data && { data }),
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

// Handle 404 routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// Graceful shutdown
const gracefulShutdown = () => {
  console.log('Received shutdown signal, closing server gracefully...');
  
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });

  // Force close server after 10secs
  setTimeout(() => {
    console.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});

module.exports = { app, server, io };