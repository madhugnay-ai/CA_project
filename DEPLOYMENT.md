# CAmukkala's Web Portal - Deployment Guide

## New Project Structure

The project has been reorganized into **backend/** and **frontend/** directories for better separation of concerns and deployment flexibility.

```
m_proj/
├── backend/              # Node.js/Express server
│   ├── app.js           # Main server file
│   ├── package.json     # Backend dependencies
│   ├── db/
│   │   ├── database.js  # SQLite config & helpers
│   │   └── portal.db    # Database file (auto-created)
│   ├── routes/
│   │   ├── auth.js      # Authentication endpoints
│   │   ├── user.js      # User document endpoints
│   │   └── admin.js     # Admin management endpoints
│   ├── uploads/         # User uploaded documents
│   └── README.md        # Backend documentation
│
├── frontend/            # Static web application
│   ├── public/
│   │   ├── css/
│   │   │   ├── style.css       # General styles
│   │   │   └── dashboard.css   # Dashboard styles
│   │   └── js/
│   │       ├── login.js        # Login logic
│   │       └── dashboard.js    # Dashboard logic
│   ├── views/
│   │   ├── login.html          # Login page
│   │   └── dashboard.html      # Dashboard page
│   └── README.md               # Frontend documentation
│
├── package.json         # Root package.json (if needed)
├── README.md           # This file
└── DEPLOYMENT.md       # Deployment instructions
```

## Deployment Options

### Option 1: Local Development

1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Start the server:
   ```bash
   node app.js
   # or
   npm start
   ```

3. Access at: `http://localhost:3000`

### Option 2: Production Docker

Create a `docker-compose.yml` in the root:

```yaml
version: '3'
services:
  web:
    build: ./backend
    ports:
      - "3000:3000"
    volumes:
      - ./backend/uploads:/app/uploads
      - ./backend/db:/app/db
    environment:
      - PORT=3000
```

Then run:
```bash
docker-compose up -d
```

### Option 3: Production Server (Ubuntu/Debian)

1. Copy `backend/` and `frontend/` to server
2. Install Node.js:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

3. Install dependencies:
   ```bash
   cd backend
   npm install --production
   ```

4. Set up systemd service (`/etc/systemd/system/webportal.service`):
   ```ini
   [Unit]
   Description=CAmukkala's Web Portal
   After=network.target

   [Service]
   Type=simple
   User=www-data
   WorkingDirectory=/path/to/backend
   ExecStart=/usr/bin/node app.js
   Restart=on-failure
   Environment="PORT=3000"

   [Install]
   WantedBy=multi-user.target
   ```

5. Enable and start:
   ```bash
   sudo systemctl enable webportal
   sudo systemctl start webportal
   ```

### Option 4: Windows IIS Deployment

Use iisnode to deploy Node.js apps:

1. Install iisnode
2. Create web.config in backend/:
   ```xml
   <configuration>
     <system.webServer>
       <handlers>
         <add name="iisnode" path="app.js" verb="*" modules="iisnode"/>
       </handlers>
       <rewrite>
         <rules>
           <rule name="LogFile" patternSyntax="ECMAScript"/>
           <rule name="Proxy">
             <match url="/*"/>
             <action type="Rewrite" url="app.js"/>
           </rule>
         </rules>
       </rewrite>
     </system.webServer>
   </configuration>
   ```

## File Structure After Organization

### Backend Responsibilities:
- ✅ Express server and routing
- ✅ SQLite database operations
- ✅ Authentication and sessions
- ✅ File management (uploads/downloads)
- ✅ API endpoints

### Frontend Responsibilities:
- ✅ HTML templates
- ✅ CSS styling
- ✅ Client-side JavaScript logic
- ✅ User interface and interactions

## Default Credentials

- **Username:** admin
- **Password:** secret@123

## Configuration

### Change Port:
Edit `backend/app.js` or set environment variable:
```bash
set PORT=8080  # Windows
export PORT=8080  # Unix
npm start
```

### Change Database Location:
Edit `backend/db/database.js`:
```javascript
const dbPath = path.join(__dirname, 'path/to/portal.db');
```

## Deployment Checklist

- [ ] Copy backend/ and frontend/ to production server
- [ ] Run `npm install --production` in backend/
- [ ] Create uploads/ directory with appropriate permissions
- [ ] Set environment variables (PORT, NODE_ENV)
- [ ] Configure firewall (port 3000 or your chosen port)
- [ ] Set up SSL/HTTPS (recommended with nginx/Apache reverse proxy)
- [ ] Configure backup strategy for database and uploads/
- [ ] Set up monitoring and logging
- [ ] Test all functionality
- [ ] Configure auto-restart on crash (systemd, pm2, or similar)

## Performance Optimization

For production:

1. **Use a reverse proxy** (nginx/Apache) to serve frontend static files
2. **Enable gzip compression** in nginx
3. **Use PM2** for process management:
   ```bash
   npm install -g pm2
   pm2 start backend/app.js --name "webportal"
   pm2 startup
   pm2 save
   ```

4. **Database optimization:**
   - Regular backups
   - Index creation for frequent queries
   - Consider SQLite WAL mode for better concurrency

## Security Notes

- ✅ Passwords are hashed with bcryptjs
- ✅ Session-based authentication
- ⚠️ Set `secure: true` in session cookie if using HTTPS
- ⚠️ Change default admin credentials after deployment
- ⚠️ Run behind HTTPS-enabled reverse proxy
- ⚠️ Regularly backup database and uploads

## Troubleshooting

**Port already in use:**
```bash
# Find process using port
netstat -ano | findstr :3000

# Change port
set PORT=3001
npm start
```

**Documents not loading:**
- Check `backend/db/database.js` logging
- Verify user_id matches in documents table
- Check file permissions on uploads/ directory

**Cannot connect to database:**
- Verify backend/db/ directory exists
- Check file permissions
- Ensure SQLite3 is installed: `npm list sqlite3`
