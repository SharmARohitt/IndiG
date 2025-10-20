import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

console.log('Starting IndiG Backend...');

const app = express();

// Basic middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.use(morgan('combined'));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV
  });
});

// Basic API route
app.get('/api/v1/status', (req, res) => {
  res.json({
    success: true,
    message: 'IndiG Backend API is running',
    version: '1.0.0',
    services: {
      database: 'Not connected (MongoDB required)',
      blockchain: 'Ready (Stacks testnet)',
      ipfs: 'Ready (Pinata)',
      ai: 'Ready (OpenAI)'
    }
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handling
app.use((error, req, res, next) => {
  console.error('Error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════════════════════╗
  ║                                                       ║
  ║   IndiG Backend API Server (Minimal Mode)           ║
  ║   Environment: ${process.env.NODE_ENV?.padEnd(37) || 'development'.padEnd(37)}║
  ║   Port: ${PORT.toString().padEnd(43)}║
  ║   Status: Running without MongoDB                    ║
  ║                                                       ║
  ║   To enable full functionality:                       ║
  ║   1. Install MongoDB                                  ║
  ║   2. Configure environment variables                  ║
  ║   3. Restart server                                   ║
  ║                                                       ║
  ╚═══════════════════════════════════════════════════════╝
  `);
});

export default app;