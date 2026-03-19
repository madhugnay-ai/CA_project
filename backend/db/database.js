const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'portal.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
  }
});

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON');

const initDatabase = () => {
  console.log('[DB] Starting database initialization...');
  
  // Create Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      email TEXT,
      role TEXT DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('[DB] Error creating users table:', err);
    else console.log('[DB] Users table ready');
  });

  // Create Categories table
  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('[DB] Error creating categories table:', err);
    else console.log('[DB] Categories table ready');
  });

  // Create Documents table
  db.run(`
    CREATE TABLE IF NOT EXISTS documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      category_id INTEGER NOT NULL,
      filename TEXT NOT NULL,
      original_filename TEXT NOT NULL,
      file_path TEXT NOT NULL,
      file_size INTEGER,
      uploaded_by INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (category_id) REFERENCES categories(id),
      FOREIGN KEY (uploaded_by) REFERENCES users(id)
    )
  `, (err) => {
    if (err) console.error('[DB] Error creating documents table:', err);
    else console.log('[DB] Documents table ready');
  });

  // Create default admin user if not exists
  setTimeout(() => {
    console.log('[DB] Running initialization sequence (admin + categories)...');
    const adminUsername = 'admin';
    const adminPassword = 'secret@123';
    const hashedPassword = bcrypt.hashSync(adminPassword, 10);

    db.get('SELECT * FROM users WHERE username = ?', [adminUsername], (err, row) => {
      if (err) {
        console.error('[DB] Error checking admin user:', err);
        return;
      }
      
      if (!row) {
        console.log('[DB] Admin user not found, creating...');
        db.run(
          'INSERT INTO users (username, password, role, email) VALUES (?, ?, ?, ?)',
          [adminUsername, hashedPassword, 'admin', 'admin@portal.local'],
          function(err) {
            if (err) {
              console.error('[DB] Error creating default admin:', err);
            } else {
              console.log('✓ Default admin user created (admin / secret@123)');
            }
          }
        );
      } else {
        console.log('[DB] Admin user already exists');
      }
    });

    // Create default categories
    const defaultCategories = ['Invoice', 'Contract', 'Report', 'Other'];
    defaultCategories.forEach(category => {
      db.get('SELECT * FROM categories WHERE name = ?', [category], (err, row) => {
        if (err) {
          console.error(`[DB] Error checking category ${category}:`, err);
          return;
        }
        
        if (!row) {
          console.log(`[DB] Creating category: ${category}`);
          db.run('INSERT INTO categories (name) VALUES (?)', [category], (err) => {
            if (err) {
              console.error(`[DB] Error creating category ${category}:`, err);
            } else {
              console.log(`✓ Category created: ${category}`);
            }
          });
        }
      });
    });
    
    console.log('[DB] Initialization sequence scheduled');
  }, 100);
};

// Helper functions
const getUser = (username, callback) => {
  db.get('SELECT * FROM users WHERE username = ?', [username], callback);
};

const getUserById = (id, callback) => {
  db.get('SELECT * FROM users WHERE id = ?', [id], callback);
};

const getAllUsers = (callback) => {
  db.all('SELECT id, username, email, role, created_at FROM users ORDER BY username', callback);
};

const createUser = (username, password, email, callback) => {
  const hashedPassword = bcrypt.hashSync(password, 10);
  db.run(
    'INSERT INTO users (username, password, email, role) VALUES (?, ?, ?, ?)',
    [username, hashedPassword, email, 'user'],
    callback
  );
};

const updateUserRole = (userId, role, callback) => {
  db.run('UPDATE users SET role = ? WHERE id = ?', [role, userId], callback);
};

const deleteUser = (userId, callback) => {
  db.run('DELETE FROM users WHERE id = ?', [userId], callback);
};

const getCategories = (callback) => {
  db.all('SELECT * FROM categories ORDER BY name', callback);
};

const getCategoryById = (id, callback) => {
  db.get('SELECT * FROM categories WHERE id = ?', [id], callback);
};

const createCategory = (name, description, callback) => {
  db.run('INSERT INTO categories (name, description) VALUES (?, ?)', [name, description], callback);
};

const deleteCategory = (categoryId, callback) => {
  db.run('DELETE FROM categories WHERE id = ?', [categoryId], callback);
};

const getUserDocuments = (userId, callback) => {
  console.log('Getting documents for user:', userId);
  
  // Use a simpler query first without complex joins
  db.all(
    `SELECT d.id, d.user_id, d.category_id, d.filename, d.original_filename, 
            d.file_path, d.file_size, d.uploaded_by, d.created_at,
            COALESCE(c.name, 'Unknown') as category_name,
            COALESCE(u.username, 'Admin') as uploaded_by_user
     FROM documents d 
     LEFT JOIN categories c ON d.category_id = c.id 
     LEFT JOIN users u ON d.uploaded_by = u.id 
     WHERE d.user_id = ? 
     ORDER BY d.created_at DESC`,
    [userId],
    (err, documents) => {
      if (err) {
        console.error('Error fetching documents for user', userId, ':', err);
      } else {
        console.log('Successfully fetched', documents ? documents.length : 0, 'documents');
      }
      callback(err, documents);
    }
  );
};

const uploadDocument = (userId, categoryId, filename, originalFilename, filePath, fileSize, uploadedBy, callback) => {
  db.run(
    'INSERT INTO documents (user_id, category_id, filename, original_filename, file_path, file_size, uploaded_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [userId, categoryId, filename, originalFilename, filePath, fileSize, uploadedBy],
    callback
  );
};

const deleteDocument = (documentId, callback) => {
  db.run('DELETE FROM documents WHERE id = ?', [documentId], callback);
};

const getDocumentById = (documentId, callback) => {
  db.get('SELECT * FROM documents WHERE id = ?', [documentId], callback);
};

const getAllDocuments = (callback) => {
  db.all(
    `SELECT d.*, c.name as category_name, u1.username as owner, u2.username as uploaded_by_user 
     FROM documents d 
     LEFT JOIN categories c ON d.category_id = c.id 
     LEFT JOIN users u1 ON d.user_id = u1.id 
     LEFT JOIN users u2 ON d.uploaded_by = u2.id 
     ORDER BY d.created_at DESC`,
    callback
  );
};

module.exports = {
  db,
  initDatabase,
  getUser,
  getUserById,
  getAllUsers,
  createUser,
  updateUserRole,
  deleteUser,
  getCategories,
  getCategoryById,
  createCategory,
  deleteCategory,
  getUserDocuments,
  uploadDocument,
  deleteDocument,
  getDocumentById,
  getAllDocuments
};
