# CAmukkala's Web Portal - Frontend

This directory contains all frontend files for the document management system.

## Frontend Structure

- **public/css/** - Stylesheets
  - `style.css` - General styles and login page
  - `dashboard.css` - Dashboard layout and components

- **public/js/** - JavaScript files
  - `login.js` - Login/registration page logic
  - `dashboard.js` - Dashboard and application logic

- **views/** - HTML templates
  - `login.html` - Login and registration page
  - `dashboard.html` - Main dashboard page

## File Organization

All frontend files are served statically by the backend Express server from this location. The server automatically routes to:
- `/` - Serves login.html or dashboard.html based on session
- `/css/*` - CSS files from `public/css/`
- `/js/*` - JavaScript files from `public/js/`

## Development

To modify the frontend:
1. Edit files in this directory
2. Changes are reflected immediately (no rebuild needed)
3. Browser cache may need clearing for CSS/JS changes

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
