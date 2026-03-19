# CAmukkala's Web Portal

A comprehensive web-based document management system with user and admin roles, built with Node.js, Express, and SQLite.

## Features

### User Features
- **User Registration**: Create account with username and password
- **User Authentication**: Secure login with session management
- **Document Management**:
  - Upload documents to organized categories
  - View and download personal documents
  - Delete personal documents
  - Documents categorized (Invoice, Contract, Report, Other)

### Admin Features
- **User Management**:
  - View all users in scrollable dropdown
  - Make users administrators
  - Remove admin privileges
  - Delete user accounts
- **Document Management**:
  - Upload documents for any user
  - View all documents in the system
  - Delete any document
  - View documents by user
- **Category Management**:
  - Create new document categories
  - Delete categories
  - Organize documents by category

### UI/UX
- **Responsive Dashboard**: Left navigation panel and right content panel
- **Tab Navigation**: Home, User Settings, and more future options
- **Clean Interface**: Modern design with intuitive navigation
- **Admin Panel**: Separate admin controls visible only to administrators

## Prerequisites

- Node.js (v14 or higher)
- npm (Node Package Manager)

## Installation

1. **Navigate to project directory:**
   ```bash
   cd m_proj
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

## Running the Application

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The application will be available at: **http://localhost:3000**

## Default Admin Credentials

| Field | Value |
|-------|-------|
| Username | `admin` |
| Password | `secret@123` |

## Project Structure

```
m_proj/
├── app.js                    # Main application entry point
├── package.json              # Dependencies and scripts
├── .gitignore               # Git ignore rules
├── README.md                # This file
├── public/                  # Static files
│   ├── css/
│   │   ├── style.css        # General styles
│   │   └── dashboard.css    # Dashboard specific styles
│   └── js/
│       ├── login.js         # Login page functionality
│       └── dashboard.js     # Dashboard functionality
├── views/                   # HTML templates
│   ├── login.html           # Login and registration page
│   └── dashboard.html       # Main dashboard
├── routes/                  # API routes
│   ├── auth.js              # Authentication routes
│   ├── user.js              # User-related routes
│   └── admin.js             # Admin-related routes
├── db/                      # Database
│   ├── database.js          # Database initialization and helpers
│   └── portal.db            # SQLite database (auto-created)
└── uploads/                 # Uploaded documents (auto-created)
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/current` - Get current user info
- `GET /api/logout` - Logout current user

### User Operations
- `GET /api/user/documents` - Get user's documents
- `POST /api/user/upload` - Upload document
- `GET /api/user/download/:id` - Download document
- `DELETE /api/user/document/:id` - Delete user's document
- `GET /api/user/categories` - Get all categories

### Admin Operations
- `GET /api/admin/users` - Get all users
- `GET /api/admin/user/:id` - Get specific user
- `GET /api/admin/user/:id/documents` - Get user's documents
- `POST /api/admin/user/:id/upload` - Upload document for user
- `POST /api/admin/user/:id/make-admin` - Make user admin
- `POST /api/admin/user/:id/remove-admin` - Remove admin privileges
- `DELETE /api/admin/user/:id` - Delete user
- `DELETE /api/admin/document/:id` - Delete document
- `GET /api/admin/categories` - Get all categories
- `POST /api/admin/category` - Create category
- `DELETE /api/admin/category/:id` - Delete category
- `GET /api/admin/documents` - Get all documents

## Database Schema

### Users Table
- `id` - Primary key
- `username` - Unique username
- `password` - Hashed password
- `email` - User email
- `role` - 'user' or 'admin'
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp

### Categories Table
- `id` - Primary key
- `name` - Unique category name
- `description` - Category description
- `created_at` - Creation timestamp

### Documents Table
- `id` - Primary key
- `user_id` - Owner user ID (foreign key)
- `category_id` - Document category (foreign key)
- `filename` - Stored filename
- `original_filename` - Original uploaded filename
- `file_path` - Path to file on disk
- `file_size` - File size in bytes
- `uploaded_by` - Admin user who uploaded (foreign key)
- `created_at` - Upload timestamp

## Security Features

- Password hashing with bcryptjs
- Session-based authentication
- Role-based access control (RBAC)
- File upload validation
- User data isolation
- SQL injection protection

## Technologies Used

- **Backend**: Node.js, Express.js
- **Database**: SQLite3
- **Authentication**: express-session, bcryptjs
- **File Handling**: multer
- **Frontend**: HTML5, CSS3, JavaScript (vanilla)

## Future Enhancements

- Password reset functionality
- Two-factor authentication
- Document versioning
- Search functionality
- Audit logging
- Document sharing between users
- Email notifications
- Export/bulk operations
- Dashboard analytics
- Advanced user permissions

## Troubleshooting

### Port Already in Use
If port 3000 is already in use, you can change it by setting the PORT environment variable:
```bash
set PORT=3001
npm start
```

### Database Issues
If you encounter database issues, delete `db/portal.db` and restart the application to reinitialize:
```bash
rm db/portal.db
npm start
```

### File Upload Issues
Ensure the `uploads/` directory has write permissions.

## Support & Customization

This is a fully customizable web portal. All code is organized and documented. Feel free to:
- Add new features
- Modify the UI/UX
- Add new document categories
- Implement additional admin features
- Customize styling and branding

## License

This project is provided as-is for use in your organization.

---

**For Windows Web Application Hosting:**
This application is built to be compatible with Windows-based web hosting platforms. Ensure Node.js is installed on your server and use a process manager like PM2 for production deployments.
