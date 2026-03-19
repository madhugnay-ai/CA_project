const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db/database');
const router = express.Router();

// Register new user
router.post('/register', (req, res) => {
  const { username, password, email } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  // Check if user already exists
  db.getUser(username, (err, user) => {
    if (user) {
      return res.status(400).json({ error: 'Username already exists' });
    }

    // Create new user
    db.createUser(username, password, email || '', (err) => {
      if (err) {
        return res.status(500).json({ error: 'Error creating user' });
      }
      res.json({ success: true, message: 'User created successfully' });
    });
  });
});

// Login
router.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  db.getUser(username, (err, user) => {
    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    // Verify password
    if (bcrypt.compareSync(password, user.password)) {
      req.session.userId = user.id;
      req.session.userRole = user.role;
      req.session.username = user.username;
      
      res.json({ 
        success: true, 
        message: 'Login successful',
        role: user.role,
        username: user.username
      });
    } else {
      res.status(401).json({ error: 'Invalid username or password' });
    }
  });
});

// Get current user
router.get('/current', (req, res) => {
  if (req.session.userId) {
    db.getUserById(req.session.userId, (err, user) => {
      if (user) {
        res.json({
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role
        });
      } else {
        res.status(404).json({ error: 'User not found' });
      }
    });
  } else {
    res.status(401).json({ error: 'Not logged in' });
  }
});

module.exports = router;
