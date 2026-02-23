import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import { fileURLToPath } from 'url';
import path from 'path';
import companiesRouter from './routes/companies.js';
import userRouter from './routes/userRoutes.js';
import dealsRouter from './routes/deals.js';
import contactsRouter from './routes/contacts.js';
import authRouter from './routes/auth.js';
import applicationsRouter from './routes/applications.js';
import analyticsRouter from './routes/analytics.js';
import { initDatabase } from './database.js';
import { passport } from './config/passport.js';
import session from 'express-session';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/crm";

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002', 'http://localhost:3003', 'http://127.0.0.1:3002'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve uploaded files statically
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use('/uploads', express.static(path.resolve(process.cwd(), 'server/uploads')));

app.use(session({
  secret: process.env.SESSION_SECRET || 'crm_session_secret',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: process.env.NODE_ENV === 'production' }
}));
app.use(passport.initialize());
app.use(passport.session());

// Health check endpoint - SIMPLE VERSION (before any complex routes)
app.get('/api/health', (req, res) => {
  const mongodbStatus = mongoose.connection.readyState;
  res.json({
    status: 'ok',
    message: 'Insight360 API is running',
    timestamp: new Date().toISOString(),
    database: {
      mongodb: mongodbStatus === 1 ? 'connected' : mongodbStatus === 2 ? 'connecting' : 'disconnected',
      sqlite: 'connected'
    }
  });
});

// MongoDB Connection - attempt connect but never let a failure crash the process
(async function tryConnectMongo() {
  try {
    // short timeout so startup isn't delayed if Mongo isn't available locally
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 3000 });
    console.log("Database Connected Successfully ✅");
  } catch (err: any) {
    console.warn("Database Connection Failed ❌", err && err.message ? err.message : err);
    // Keep process running and allow SQLite fallback. Attach error handler for future logs.
    mongoose.connection.on('error', e => console.warn('MongoDB connection error:', e));
  }
})();

// Routes - OAuth routes at /auth (for Google/LinkedIn redirects)
app.use('/auth', authRouter);

// API routes
app.use('/api/auth', authRouter);
app.use('/api/companies', companiesRouter);
app.use('/api/users', userRouter);
app.use('/api/deals', dealsRouter);
app.use('/api/contacts', contactsRouter);
app.use('/api/applications', applicationsRouter);
app.use('/api/analytics', analyticsRouter);

// OAuth Status endpoint
app.get('/api/oauth-status', (req, res) => {
  const isGoogleConfigured = process.env.GOOGLE_CLIENT_ID && 
    process.env.GOOGLE_CLIENT_ID !== 'your_google_client_id' &&
    process.env.GOOGLE_CLIENT_ID !== '';
  const isLinkedInConfigured = process.env.LINKEDIN_CLIENT_ID && 
    process.env.LINKEDIN_CLIENT_ID !== 'your_linkedin_client_id' &&
    process.env.LINKEDIN_CLIENT_ID !== '';

  res.json({
    google: {
      configured: isGoogleConfigured,
      message: isGoogleConfigured ? 'Ready' : 'Not configured - OAuth buttons hidden'
    },
    linkedin: {
      configured: isLinkedInConfigured,
      message: isLinkedInConfigured ? 'Ready' : 'Not configured - OAuth buttons hidden'
    }
  });
});

// Initialize database and start server
async function startServer() {
  try {
    await initDatabase();
    console.log('SQLite Database initialized successfully');

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
