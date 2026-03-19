const express = require('express');
const session = require('express-session');
const path = require('path');
const db = require('./db/database');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend/public')));

// Session configuration
app.use(session({
  secret: 'camukkala-secret-key-2026',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, httpOnly: true }
}));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/admin', adminRoutes);

// Serve main page
app.get('/', (req, res) => {
  if (req.session.userId) {
    res.sendFile(path.join(__dirname, '../frontend/views', 'dashboard.html'));
  } else {
    res.sendFile(path.join(__dirname, '../frontend/views', 'login.html'));
  }
});

// Check session status
app.get('/api/session', (req, res) => {
  if (req.session.userId) {
    res.json({
      loggedIn: true,
      userId: req.session.userId,
      userRole: req.session.userRole
    });
  } else {
    res.json({ loggedIn: false });
  }
});

// Logout
app.get('/api/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

// Initialize database
console.log('[APP] Initializing database...');
db.initDatabase();

// Start server
app.listen(PORT, () => {
  console.log(`\n[APP] ✓ CAmukkala's Web Portal is running on http://localhost:${PORT}`);
  console.log(`[APP] ✓ Database initialized`);
  console.log(`[APP] ✓ Default admin credentials: admin / secret@123`);
  console.log(`[APP] ✓ Ready to accept requests\n`);
});

module.exports = app;
