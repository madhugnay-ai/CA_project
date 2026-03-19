# CAmukkala's Web Portal - Package Configuration

This directory contains the backend server files for the document management system.

## Backend Files

- **app.js** - Main Express server entry point
- **db/** - Database configuration and helpers
- **routes/** - API route handlers (auth, user, admin)
- **uploads/** - Uploaded documents storage

## Installation

From this directory, run:

```bash
npm install
```

## Running the Server

Set port and start:

```bash
set PORT=3000
node app.js
```

Or with npm:

```bash
npm start
```

## Database

The SQLite database (portal.db) is automatically created in this directory on first run.

## Accessing from Frontend

The frontend files are served from ../frontend/ directory:
- Static files: ../frontend/public/
- HTML views: ../frontend/views/

## API Endpoints

All API routes are prefixed with `/api/`:
- `/api/auth/` - Authentication (login, register)
- `/api/user/` - User operations (documents, categories)
- `/api/admin/` - Admin operations (user management)

## Environment Variables

- `PORT` - Server port (default: 3000)
