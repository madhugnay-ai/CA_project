const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../db/database');
const router = express.Router();

// Middleware to check if user is admin
const requireAdmin = (req, res, next) => {
  if (!req.session.userId || req.session.userRole !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({ storage });

// Get all users
router.get('/users', requireAdmin, (req, res) => {
  db.getAllUsers((err, users) => {
    if (err) {
      return res.status(500).json({ error: 'Error fetching users' });
    }
    res.json(users || []);
  });
});

// Get user details
router.get('/user/:id', requireAdmin, (req, res) => {
  db.getUserById(req.params.id, (err, user) => {
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    });
  });
});

// Get documents for a specific user
router.get('/user/:id/documents', requireAdmin, (req, res) => {
  db.getUserDocuments(req.params.id, (err, documents) => {
    if (err) {
      return res.status(500).json({ error: 'Error fetching documents' });
    }
    res.json(documents || []);
  });
});

// Upload document for a user
router.post('/user/:id/upload', requireAdmin, upload.single('document'), (req, res) => {
  const userId = req.params.id;
  const { categoryId } = req.body;

  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  if (!categoryId) {
    fs.unlinkSync(req.file.path);
    return res.status(400).json({ error: 'Category required' });
  }

  const filePath = req.file.path;
  const fileSize = req.file.size;

  db.uploadDocument(
    userId,
    categoryId,
    req.file.filename,
    req.file.originalname,
    filePath,
    fileSize,
    req.session.userId,
    (err) => {
      if (err) {
        fs.unlinkSync(filePath);
        return res.status(500).json({ error: 'Error uploading document' });
      }
      res.json({ success: true, message: 'Document uploaded successfully' });
    }
  );
});

// Make user an admin
router.post('/user/:id/make-admin', requireAdmin, (req, res) => {
  const userId = req.params.id;

  db.updateUserRole(userId, 'admin', (err) => {
    if (err) {
      return res.status(500).json({ error: 'Error updating user role' });
    }
    res.json({ success: true, message: 'User is now an admin' });
  });
});

// Remove admin privileges
router.post('/user/:id/remove-admin', requireAdmin, (req, res) => {
  const userId = req.params.id;

  db.updateUserRole(userId, 'user', (err) => {
    if (err) {
      return res.status(500).json({ error: 'Error updating user role' });
    }
    res.json({ success: true, message: 'Admin privileges removed' });
  });
});

// Delete user
router.delete('/user/:id', requireAdmin, (req, res) => {
  const userId = req.params.id;

  // Prevent deleting the last/current admin
  if (userId == req.session.userId) {
    return res.status(400).json({ error: 'Cannot delete your own admin account' });
  }

  db.deleteUser(userId, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Error deleting user' });
    }
    res.json({ success: true, message: 'User deleted' });
  });
});

// Delete document (admin)
router.delete('/document/:id', requireAdmin, (req, res) => {
  const documentId = req.params.id;

  db.getDocumentById(documentId, (err, document) => {
    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Delete file from disk
    if (fs.existsSync(document.file_path)) {
      fs.unlinkSync(document.file_path);
    }

    // Delete from database
    db.deleteDocument(documentId, (err) => {
      if (err) {
        return res.status(500).json({ error: 'Error deleting document' });
      }
      res.json({ success: true, message: 'Document deleted' });
    });
  });
});

// Get all categories
router.get('/categories', requireAdmin, (req, res) => {
  db.getCategories((err, categories) => {
    if (err) {
      return res.status(500).json({ error: 'Error fetching categories' });
    }
    res.json(categories || []);
  });
});

// Create category
router.post('/category', requireAdmin, (req, res) => {
  const { name, description } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Category name required' });
  }

  db.createCategory(name, description || '', (err) => {
    if (err) {
      return res.status(500).json({ error: 'Error creating category' });
    }
    res.json({ success: true, message: 'Category created' });
  });
});

// Delete category
router.delete('/category/:id', requireAdmin, (req, res) => {
  const categoryId = req.params.id;

  db.deleteCategory(categoryId, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Error deleting category' });
    }
    res.json({ success: true, message: 'Category deleted' });
  });
});

// Get all documents (admin view)
router.get('/documents', requireAdmin, (req, res) => {
  db.getAllDocuments((err, documents) => {
    if (err) {
      return res.status(500).json({ error: 'Error fetching documents' });
    }
    res.json(documents || []);
  });
});

module.exports = router;
