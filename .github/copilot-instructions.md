<!-- CAmukkala's Web Portal - Copilot Instructions -->

This workspace contains a comprehensive Node.js/Express web-based document management system.

## Project Overview
- **Name**: CAmukkala's Web Portal
- **Type**: Node.js Express Application with SQLite Database
- **Purpose**: User and Admin document management system
- **Stack**: JavaScript/Node.js, Express, SQLite, HTML/CSS

## Key Features
1. User authentication and registration
2. Document upload/download/management
3. Admin panel with user management
4. Document categorization
5. Role-based access control

## Getting Started
1. Run `npm install` to install dependencies
2. Run `npm start` to start the server
3. Access at http://localhost:3000
4. Default admin: username: `admin`, password: `secret@123`

## Project Structure
- `app.js` - Main application file
- `routes/` - API route handlers
- `db/database.js` - Database initialization and helpers
- `public/` - Frontend files (CSS, JavaScript)
- `views/` - HTML templates
- `uploads/` - Document storage directory

## Important Files
- Database: `db/portal.db` (auto-created)
- Routes: `routes/auth.js`, `routes/user.js`, `routes/admin.js`
- Frontend: `views/login.html`, `views/dashboard.html`

## Development
- Development mode with auto-reload: `npm run dev`
- Uses nodemon for development
- Session-based authentication
- File uploads handled by multer
- Passwords hashed with bcryptjs

## Database
- SQLite with auto-initialization
- Four default categories created: Invoice, Contract, Report, Other
- Default admin user auto-created
- Foreign key constraints enabled for data integrity
