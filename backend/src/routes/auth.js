/**
 * Auth route — staff accounts are stored in a local JSON file (users.json).
 *
 * Certificate data lives in SharePoint Excel (or the local demo store when
 * DEMO_MODE=true). Keeping password hashes out of the spreadsheet means the
 * shared workbook never contains credentials.
 *
 * The first admin account is created automatically from ADMIN_EMAIL /
 * ADMIN_PASSWORD the first time the API starts.
 */
const express  = require('express');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const path     = require('path');
const fs       = require('fs');
const { authenticate } = require('../middleware/auth');

const router   = express.Router();

const BACKEND_DIR = path.join(__dirname, '../..');
const USERS_FILE = process.env.USERS_FILE
  ? (path.isAbsolute(process.env.USERS_FILE)
      ? process.env.USERS_FILE
      : path.join(BACKEND_DIR, process.env.USERS_FILE))
  : path.join(BACKEND_DIR, 'users.json');

// Must match middleware/auth.js.
const JWT_SECRET      = process.env.JWT_SECRET || 'dev-only-insecure-secret-change-me';
const JWT_EXPIRES_IN  = process.env.JWT_EXPIRES_IN || '8h';

const ADMIN_NAME     = process.env.ADMIN_NAME || 'Administrator';
const ADMIN_EMAIL    = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'ChangeMe123!';

// ── Helpers ───────────────────────────────────────────────────────────────
function readUsers() {
  if (!fs.existsSync(USERS_FILE)) {
    // Bootstrap with the admin account configured through environment vars.
    const defaultUsers = [{
      id:            uuidv4(),
      full_name:     ADMIN_NAME,
      email:         ADMIN_EMAIL,
      password_hash: bcrypt.hashSync(ADMIN_PASSWORD, 10),
      role:          'super_admin',
      created_at:    new Date().toISOString(),
    }];
    fs.mkdirSync(path.dirname(USERS_FILE), { recursive: true });
    fs.writeFileSync(USERS_FILE, JSON.stringify(defaultUsers, null, 2));
    console.log(`[auth] Created default admin user: ${ADMIN_EMAIL}`);
    if (process.env.NODE_ENV !== 'production') {
      console.log('[auth] Change ADMIN_PASSWORD in .env before deploying publicly.');
    }
    return defaultUsers;
  }
  return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
}

function writeUsers(users) {
  fs.mkdirSync(path.dirname(USERS_FILE), { recursive: true });
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

function safeUser(u) {
  const { password_hash, ...rest } = u;
  return rest;
}

// ── POST /api/auth/login ──────────────────────────────────────────────────
router.post('/login', (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'email and password are required' });

    const users = readUsers();
    const user  = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user || !bcrypt.compareSync(password, user.password_hash))
      return res.status(401).json({ error: 'Invalid email or password' });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );
    res.json({ token, user: safeUser(user) });
  } catch (err) { next(err); }
});

// ── GET /api/auth/me ──────────────────────────────────────────────────────
router.get('/me', authenticate, (req, res, next) => {
  try {
    const users = readUsers();
    const user  = users.find(u => u.id === req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(safeUser(user));
  } catch (err) { next(err); }
});

// ── GET /api/auth/users ───────────────────────────────────────────────────
router.get('/users', authenticate, (req, res, next) => {
  try {
    if (req.user.role !== 'super_admin') return res.status(403).json({ error: 'Forbidden' });
    res.json(readUsers().map(safeUser));
  } catch (err) { next(err); }
});

// ── POST /api/auth/users ──────────────────────────────────────────────────
router.post('/users', authenticate, (req, res, next) => {
  try {
    if (req.user.role !== 'super_admin') return res.status(403).json({ error: 'Forbidden' });
    const { full_name, email, password, role } = req.body;
    if (!full_name || !email || !password) return res.status(400).json({ error: 'full_name, email, password required' });

    const users = readUsers();
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase()))
      return res.status(400).json({ error: 'Email already exists' });

    const newUser = {
      id:            uuidv4(),
      full_name:     full_name.trim(),
      email:         email.toLowerCase().trim(),
      password_hash: bcrypt.hashSync(password, 10),
      role:          role === 'super_admin' ? 'super_admin' : 'training_officer',
      created_at:    new Date().toISOString(),
    };
    users.push(newUser);
    writeUsers(users);
    res.status(201).json(safeUser(newUser));
  } catch (err) { next(err); }
});

// ── PATCH /api/auth/users/:id/password ───────────────────────────────────
router.patch('/users/:id/password', authenticate, (req, res, next) => {
  try {
    if (req.user.role !== 'super_admin' && req.user.id !== req.params.id)
      return res.status(403).json({ error: 'Forbidden' });

    const { password } = req.body;
    if (!password) return res.status(400).json({ error: 'password required' });

    const users = readUsers();
    const idx   = users.findIndex(u => u.id === req.params.id);
    if (idx < 0) return res.status(404).json({ error: 'User not found' });

    users[idx].password_hash = bcrypt.hashSync(password, 10);
    writeUsers(users);
    res.json({ message: 'Password updated' });
  } catch (err) { next(err); }
});

module.exports = router;
