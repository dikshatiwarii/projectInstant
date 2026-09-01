require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./src/config/swagger');

const authRoutes = require('./src/routes/auth');
const dashboardRoutes = require('./src/routes/dashboard');
const bookingRoutes = require('./src/routes/bookings');
const mechanicRoutes = require('./src/routes/mechanics');
const customerRoutes = require('./src/routes/customers');
const analyticsRoutes = require('./src/routes/analytics');
const { initializeSocket } = require('./src/socket/handlers');

const app = express();
const server = http.createServer(app);

// Dynamic CORS configuration for local and Vercel deployments
const corsOriginHandler = (origin, callback) => {
  if (!origin) return callback(null, true);
  const cleanOrigin = origin.replace(/\/$/, '');
  const frontendEnv = process.env.FRONTEND_URL ? process.env.FRONTEND_URL.replace(/\/$/, '') : null;

  if (
    cleanOrigin === frontendEnv ||
    cleanOrigin.endsWith('.vercel.app') ||
    cleanOrigin.includes('localhost')
  ) {
    return callback(null, true);
  }
  return callback(null, true);
};

// Socket.IO setup
const io = new Server(server, {
  cors: {
    origin: corsOriginHandler,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
  },
});

// Initialize socket handlers
initializeSocket(io);

// Make io accessible in routes/controllers
app.set('io', io);

// Security middleware
app.use(helmet());
app.use(compression());
app.use(morgan('dev'));

// CORS
app.use(
  cors({
    origin: corsOriginHandler,
    credentials: true,
  })
);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// API Documentation
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Instant Mechanic API Docs',
}));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/mechanics', mechanicRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/analytics', analyticsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Instant Mechanic API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// Database connection
const connectDB = async () => {
  try {
    let uri = process.env.MONGODB_URI;
    const isPlaceholder = !uri || uri.includes('your_mongodb_atlas_uri_here');

    if (isPlaceholder) {
      console.log('⚡ Using MongoMemoryServer for instant zero-config operations...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      uri = mongod.getUri();
      process.env.MONGODB_URI = uri;
      await mongoose.connect(uri);
      console.log('✅ In-Memory MongoDB connected successfully at:', uri);
    } else {
      try {
        await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
        console.log('✅ MongoDB connected successfully');
      } catch (err) {
        console.log('⚠️  Remote/Local MongoDB failed. Falling back to MongoMemoryServer...');
        const { MongoMemoryServer } = require('mongodb-memory-server');
        const mongod = await MongoMemoryServer.create();
        uri = mongod.getUri();
        process.env.MONGODB_URI = uri;
        await mongoose.connect(uri);
        console.log('✅ In-Memory MongoDB connected successfully at:', uri);
      }
    }

    // Auto-seed if database is empty
    const Booking = require('./src/models/Booking');
    const bookingCount = await Booking.countDocuments();
    if (bookingCount === 0) {
      console.log('🌱 Database is empty. Auto-seeding 520+ bookings, customers, mechanics...');
      const seed = require('./src/seed/seed');
      await seed(false);
    }
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📚 API Docs: http://localhost:${PORT}/api/docs`);
    console.log(`🔌 WebSocket ready`);
  });
});

module.exports = { app, io };
