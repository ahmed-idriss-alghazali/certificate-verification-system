const path = require('path');

// Load backend/.env regardless of the directory the process is started from.
// ENV_FILE selects a different file (relative paths resolve against backend/),
// e.g. ENV_FILE=.env.demo for the built-in demo. Variables already set in the
// process environment always win over values from the file.
const BACKEND_DIR = path.join(__dirname, '..');
const ENV_FILE = process.env.ENV_FILE
  ? path.resolve(BACKEND_DIR, process.env.ENV_FILE)
  : path.join(BACKEND_DIR, '.env');
require('dotenv').config({ path: ENV_FILE });

const express  = require('express');
const cors     = require('cors');
const helmet   = require('helmet');
const morgan   = require('morgan');

const authRoutes        = require('./routes/auth');
const certificateRoutes = require('./routes/certificates');
const reportRoutes      = require('./routes/reports');
const verifyRoutes      = require('./routes/verify');
const errorHandler      = require('./middleware/errorHandler');
const { generalLimiter } = require('./middleware/rateLimiter');

const app  = express();
const PORT = process.env.PORT || 3001;
const DEMO_MODE = String(process.env.DEMO_MODE).toLowerCase() === 'true';
const SERVE_FRONTEND = String(process.env.SERVE_FRONTEND).toLowerCase() === 'true';

// ─── Security ─────────────────────────────────────────────────────────────
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  // The built SPA is served from the same origin, so a relaxed CSP is safe.
  contentSecurityPolicy: false,
}));

app.use(cors({
  origin: process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',').map(s => s.trim())
    : ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:3001'],
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ─── General middleware ────────────────────────────────────────────────────
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(generalLimiter);
app.set('trust proxy', 1);

// ─── Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth',         authRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/reports',      reportRoutes);
app.use('/api/verify',       verifyRoutes);

// Cache bust — called by the frontend Refresh button
app.post('/api/cache/clear', (req, res) => {
  const db = require('./services/excelDb');
  db.bust();
  res.json({
    ok: true,
    message: DEMO_MODE
      ? 'Cache cleared — demo data reloaded'
      : 'Cache cleared — next read will fetch live from SharePoint',
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status:    'ok',
    service:   'Certificate Verification API',
    database:  DEMO_MODE ? 'Local demo store' : 'SharePoint Excel',
    demo_mode: DEMO_MODE,
    timestamp: new Date().toISOString(),
  });
});

// ─── Optional: serve the built SPA from the same Node process ─────────────
// Enabled with SERVE_FRONTEND=true (used by the demo and the Docker image).
// It keeps the demo to a single process and one public port.
if (SERVE_FRONTEND) {
  const distDir = path.resolve(__dirname, '../../frontend/dist');
  app.use(express.static(distDir));
  app.get(/^\/(?!api).*/, (req, res, next) => {
    res.sendFile(path.join(distDir, 'index.html'), err => {
      if (err) next(err);
    });
  });
}

app.use((req, res) => res.status(404).json({ error: `Cannot ${req.method} ${req.path}` }));
app.use(errorHandler);

if (!DEMO_MODE) {
  const missing = [
    'AZURE_TENANT_ID',
    'AZURE_CLIENT_ID',
    'AZURE_CLIENT_SECRET',
    'SHAREPOINT_SITE_URL',
    'EXCEL_FILE_PATH',
  ].filter(key => !process.env[key]);

  if (missing.length) {
    console.warn(
      `⚠️  Microsoft Graph is not fully configured. Missing: ${missing.join(', ')}`
    );
    console.warn(
      '   Set these in backend/.env, or use DEMO_MODE=true to run without SharePoint.'
    );
  }
}

app.listen(PORT, () => {
  console.log(`🚀 Certificate Verification API  →  http://localhost:${PORT}`);
  if (DEMO_MODE) {
    console.log('   Database: local demo store (DEMO_MODE=true)');
  } else {
    console.log('   Database: SharePoint Excel (via Microsoft Graph)');
    console.log(`   Site: ${process.env.SHAREPOINT_SITE_URL || 'not set'}`);
  }
  if (SERVE_FRONTEND) {
    console.log('   Frontend: serving frontend/dist from this process');
  }
});

module.exports = app;
