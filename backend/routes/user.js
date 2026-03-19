const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../db/database');
const router = express.Router();

// Middleware to check if user is logged in
const requireLogin = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Not logged in' });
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

// Upload document
router.post('/upload', requireLogin, upload.single('document'), (req, res) => {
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
    req.session.userId,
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

// Debug: Check raw database
router.get('/debug/user-id', requireLogin, (req, res) => {
  res.json({
    sessionUserId: req.session.userId,
    sessionUserRole: req.session.userRole,
    sessionUsername: req.session.username
  });
});

// Debug: Get raw documents count
router.get('/debug/doc-count', requireLogin, (req, res) => {
  db.db.get('SELECT COUNT(*) as total FROM documents', (err, result) => {
    if (err) {
      return res.json({ error: err.message });
    }
    
    db.db.all('SELECT user_id, COUNT(*) as count FROM documents GROUP BY user_id', (err, rows) => {
      if (err) {
        return res.json({ error: err.message });
      }
      
      res.json({
        totalDocuments: result.total,
        byUser: rows
      });
    });
  });
});

// Get user's documents
router.get('/documents', requireLogin, (req, res) => {
  const startTime = Date.now();
  console.log('\n[USER-ROUTE] === /documents request started ===');
  console.log('[USER-ROUTE] Session userId:', req.session.userId);
  console.log('[USER-ROUTE] Session userRole:', req.session.userRole);
  console.log('[USER-ROUTE] Session username:', req.session.username);
  
  if (!req.session.userId) {
    console.error('[USER-ROUTE] ERROR: No userId in session!');
    return res.status(401).json({ error: 'Session userId missing' });
  }
  
  // Direct database query without the helper function
  const query = "SELECT d.id, d.user_id, d.category_id, d.filename, d.original_filename, d.file_path, d.file_size, d.uploaded_by, d.created_at, COALESCE(c.name, 'Unknown') as category_name, COALESCE(u.username, 'Admin') as uploaded_by_user FROM documents d LEFT JOIN categories c ON d.category_id = c.id LEFT JOIN users u ON d.uploaded_by = u.id WHERE d.user_id = ? ORDER BY d.created_at DESC";
  
  console.time('[USER-ROUTE] DB Query Time');
  console.log('[USER-ROUTE] Executing query with userId:', req.session.userId);
  
  db.db.all(
    query,
    [req.session.userId],
    (err, documents) => {
      console.timeEnd('[USER-ROUTE] DB Query Time');
      
      if (err) {
        console.error('[USER-ROUTE] ❌ Error fetching documents for user', req.session.userId, ':', err);
        console.error('[USER-ROUTE] Error details:', err.message, err.stack);
        return res.status(500).json({ error: 'Error fetching documents: ' + err.message });
      }
      
      const docCount = documents ? documents.length : 0;
      console.log('[USER-ROUTE] ✓ Fetched', docCount, 'documents for user', req.session.userId);
      
      if (docCount > 0) {
        console.log('[USER-ROUTE] Document list:', JSON.stringify(documents, null, 2));
      }
      
      console.log('[USER-ROUTE] Total request time:', Date.now() - startTime, 'ms');
      console.log('[USER-ROUTE] === /documents request completed ===\n');
      
      res.json(documents || []);
    }
  );
});

// Download document
router.get('/download/:id', requireLogin, (req, res) => {
  const documentId = req.params.id;

  db.getDocumentById(documentId, (err, document) => {
    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Check if user owns this document
    if (document.user_id !== req.session.userId && req.session.userRole !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const filePath = document.file_path;
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found on server' });
    }

    res.download(filePath, document.original_filename);
  });
});

// Delete document
router.delete('/document/:id', requireLogin, (req, res) => {
  const documentId = req.params.id;

  db.getDocumentById(documentId, (err, document) => {
    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Check if user owns this document or is admin
    if (document.user_id !== req.session.userId && req.session.userRole !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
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

// Get categories
router.get('/categories', requireLogin, (req, res) => {
  db.getCategories((err, categories) => {
    if (err) {
      return res.status(500).json({ error: 'Error fetching categories' });
    }
    res.json(categories || []);
  });
});

module.exports = router;
