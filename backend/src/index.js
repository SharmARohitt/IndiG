import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { createServer } from 'http';
import { Server } from 'socket.io';
import rateLimit from 'express-rate-limit';

// Import routes
import artworkRoutes from './routes/artwork.routes.js';
import artistRoutes from './routes/artist.routes.js';
import blockchainRoutes from './routes/blockchain.routes.js';
import daoRoutes from './routes/dao.routes.js';
import aiRoutes from './routes/ai.routes.js';
import marketplaceRoutes from './routes/marketplace.routes.js';
import evolutionRoutes from './routes/evolution.routes.js';

// Import middleware
import { errorHandler } from './middleware/error.middleware.js';
import { logger } from './utils/logger.js';

// Load environment variables
dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV
  });
});

// API Routes
const API_VERSION = process.env.API_VERSION || 'v1';
app.use(`/api/${API_VERSION}/artworks`, artworkRoutes);
app.use(`/api/${API_VERSION}/artists`, artistRoutes);
app.use(`/api/${API_VERSION}/blockchain`, blockchainRoutes);
app.use(`/api/${API_VERSION}/dao`, daoRoutes);
app.use(`/api/${API_VERSION}/ai`, aiRoutes);
app.use(`/api/${API_VERSION}/marketplace`, marketplaceRoutes);
app.use(`/api/${API_VERSION}/evolution`, evolutionRoutes);

// Socket.IO for real-time updates
io.on('connection', (socket) => {
  logger.info(`Client connected: ${socket.id}`);
  
  socket.on('subscribe-artwork', (tokenId) => {
    socket.join(`artwork-${tokenId}`);
    logger.info(`Client ${socket.id} subscribed to artwork ${tokenId}`);
  });
  
  socket.on('subscribe-dao', () => {
    socket.join('dao-updates');
    logger.info(`Client ${socket.id} subscribed to DAO updates`);
  });
  
  socket.on('disconnect', () => {
    logger.info(`Client disconnected: ${socket.id}`);
  });
});

// Make io available to routes
app.set('io', io);

// Error handling
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// MongoDB Connection
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    logger.info(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

// Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  
  httpServer.listen(PORT, () => {
    logger.info(`
    ╔═══════════════════════════════════════════════════════╗
    ║                                                       ║
    ║   IndiG Backend API Server                           ║
    ║   Environment: ${process.env.NODE_ENV?.padEnd(37) || 'development'.padEnd(37)}║
    ║   Port: ${PORT.toString().padEnd(43)}║
    ║   API Version: ${API_VERSION.padEnd(38)}║
    ║   Network: ${(process.env.STACKS_NETWORK || 'testnet').padEnd(40)}║
    ║                                                       ║
    ║   Server is running and ready to accept requests     ║
    ║                                                       ║
    ╚═══════════════════════════════════════════════════════╝
    `);
  });
};

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  httpServer.close(() => {
    logger.info('HTTP server closed');
    mongoose.connection.close(false, () => {
      logger.info('MongoDB connection closed');
      process.exit(0);
    });
  });
});

process.on('unhandledRejection', (err) => {
  logger.error(`Unhandled Rejection: ${err.message}`);
  httpServer.close(() => process.exit(1));
});

startServer();

export { io };
