import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/database';
import { connectRedis } from './config/redis';

// Load environment variables FIRST
dotenv.config();

console.log('============================================');
console.log('Starting Hotel Booking API Server');
console.log('============================================');
console.log('Node Version:', process.version);
console.log('Environment:', process.env.NODE_ENV || 'development');
console.log('PORT:', process.env.PORT || '5000');
console.log('MONGODB_URI:', process.env.MONGODB_URI ? 'configured' : 'MISSING');
console.log('============================================');

// Import routes
import authRoutes from './routes/auth';
import hotelRoutes from './routes/hotels';
import roomRoutes from './routes/rooms';
import bookingRoutes from './routes/bookings';
import tokenRoutes from './routes/tokens';
import userRoutes from './routes/users';
import configRoutes from './routes/config';
import monitorRoutes from './routes/monitor';
import seedRoutes from './routes/seed';

// Initialize Express app
const app: Application = express();
const PORT = parseInt(process.env.PORT || '5000', 10);
const HOST = process.env.HOST || '0.0.0.0';

console.log('Express app initialized');

// Middleware
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'https://jetwinginternational.com',
  'https://www.jetwinginternational.com',
  'https://jetwing-hotel.pages.dev',
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(null, true); // Allow all origins in development
    }
  },
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

console.log('Middleware configured');

// Health check route - Root endpoint
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'Jetwing Hotel Booking API',
    version: '1.0.1',
    status: 'running',
    timestamp: new Date().toISOString(),
    nodeVersion: process.version,
  });
});

// Debug health check with DB status
app.get('/api/health', (req: Request, res: Response) => {
  const mongoose = require('mongoose');
  res.json({
    status: 'running',
    environment: process.env.NODE_ENV || 'development',
    nodeVersion: process.version,
    mongodb: {
      connected: mongoose.connection.readyState === 1,
      readyState: mongoose.connection.readyState,
      host: mongoose.connection.host || 'not connected',
      name: mongoose.connection.name || 'not connected',
    },
    mongoUri: process.env.MONGODB_URI ? 'configured' : 'missing',
    port: PORT,
    host: HOST,
    timestamp: new Date().toISOString(),
  });
});

console.log('Routes: health checks configured');

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/hotels', hotelRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tokens', tokenRoutes);
app.use('/api/system', configRoutes);
app.use('/api/monitor', monitorRoutes);
app.use('/api/seed', seedRoutes);

console.log('Routes: API routes configured');

// 404 Handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error Handler
app.use((err: any, req: Request, res: Response, next: any) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

console.log('Error handlers configured');

// Start server
const startServer = async () => {
  try {
    console.log('='.repeat(60));
    console.log('  Initializing Server Components');
    console.log('='.repeat(60));

    // Connect to database (non-blocking)
    console.log('Attempting database connection...');
    connectDB().catch(err => {
      console.error('Database connection failed, but server will continue:', err.message);
    });

    // Connect to Redis (optional, will fallback to in-memory cache)
    console.log('Attempting Redis connection...');
    connectRedis().catch(err => {
      console.log('Redis unavailable, using in-memory cache');
    });

    // Start listening on 0.0.0.0 for Railway
    console.log(`Starting HTTP server on ${HOST}:${PORT}...`);
    const server = app.listen(PORT, HOST, () => {
      console.log('='.repeat(60));
      console.log('  ✅ Server Started Successfully!');
      console.log('='.repeat(60));
      console.log(`  > Server running on http://${HOST}:${PORT}`);
      console.log(`  > Node Version: ${process.version}`);
      console.log(`  > Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`  > Redis: ${process.env.REDIS_URL ? 'Enabled' : 'In-Memory Cache'}`);
      console.log(`  > Health Check: http://${HOST}:${PORT}/api/health`);
      console.log('='.repeat(60));
    });

    // Handle server errors
    server.on('error', (error: any) => {
      console.error('❌ SERVER ERROR:', error);
      if (error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use`);
        process.exit(1);
      } else {
        console.error('❌ Server error:', error);
        process.exit(1);
      }
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
      console.log('SIGTERM signal received: closing HTTP server');
      server.close(() => {
        console.log('HTTP server closed');
        process.exit(0);
      });
    });

    // Log uncaught exceptions
    process.on('uncaughtException', (error) => {
      console.error('❌ UNCAUGHT EXCEPTION:', error);
      process.exit(1);
    });

    process.on('unhandledRejection', (reason, promise) => {
      console.error('❌ UNHANDLED REJECTION at:', promise, 'reason:', reason);
      process.exit(1);
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

console.log('Starting server initialization...');
startServer();

export default app;
