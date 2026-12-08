# KGMS Energy ERP – Production Deployment Guide
**Application:** KGMS Energy ERP Management System  
**Stack:** MERN (MongoDB · Express.js · React.js · Node.js)  
**Business Editions:** Honda · Cummins · Solar  

---

## 1. Prerequisites

* **Runtime:** Node.js 20+ LTS
* **Database:** MongoDB 7.x (Self-hosted Replica Set or MongoDB Atlas)
* **Reverse Proxy & Web Server:** Nginx (with SSL / TLS 1.3)
* **Process Manager:** PM2 (recommended for Node.js clustering)

---

## 2. Directory Structure Overview

```
kgms-energy-erp/
├── client/           # React 18 frontend (Vite + Tailwind CSS)
│   └── dist/         # Production static bundle
├── server/           # Node.js + Express backend
│   └── src/          # API, Middlewares, Modules, Models, Schedulers
└── docs/             # Technical architecture & deployment guides
```

---

## 3. Server Configuration & Environment Variables

Copy `server/.env.example` to `server/.env` and update the parameters for production:

```ini
# ── Server ──
NODE_ENV=production
PORT=5000

# ── MongoDB Connection String ──
# Use MongoDB Atlas or replica set with TLS/SSL enabled
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/kgms_erp?retryWrites=true&w=majority

# ── JWT Security (Generate cryptographically secure 64-char strings) ──
JWT_ACCESS_SECRET=your_production_secure_access_secret_min_32_characters_here
JWT_REFRESH_SECRET=your_production_secure_refresh_secret_min_32_characters_here
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# ── CORS ──
CLIENT_URL=https://erp.kgmsenergy.com

# ── File Storage Provider ──
STORAGE_ADAPTER=local
LOCAL_UPLOAD_DIR=uploads
# Or for Amazon S3:
# STORAGE_ADAPTER=s3
# AWS_ACCESS_KEY_ID=AKIA...
# AWS_SECRET_ACCESS_KEY=...
# AWS_REGION=ap-south-1
# AWS_BUCKET_NAME=kgms-energy-erp-docs

# ── Automated Notifications ──
NOTIFICATION_ADAPTER=console
# Or for live SMTP Email:
# NOTIFICATION_ADAPTER=email
# SMTP_HOST=smtp.sendgrid.net
# SMTP_PORT=587
# SMTP_USER=apikey
# SMTP_PASS=...
# SMTP_FROM=noreply@kgmsenergy.com

# ── External Billing Integration ──
BILLING_ADAPTER=mock
# When live external billing software API is provided:
# BILLING_ADAPTER=live
# BILLING_API_URL=https://api.externalbilling.com/v1
# BILLING_API_KEY=...
```

---

## 4. Database Seeding (First-Time Setup)

To seed initial roles, departments, system settings, component master catalog, and the Super Admin account:

```bash
cd server
npm run seed
```

Default Super Admin Account:
* **Email:** `admin@kgmsenergy.com`
* **Default Password:** `Admin@12345`  
*(Must be changed immediately upon first login in production).*

---

## 5. Building & Deploying

### Step 1: Build Frontend

```bash
cd client
npm install --frozen-lockfile
npm run build
```
This produces optimized production assets in `client/dist/` with chunked vendor bundles (`vendor-react`, `vendor-redux`, `vendor-charts`, `vendor-icons`).

### Step 2: Start Backend with PM2

```bash
cd server
npm install --production --frozen-lockfile
pm2 start src/server.js --name "kgms-erp-api" -i max
pm2 save
pm2 startup
```

---

## 6. Nginx Reverse Proxy & SSL Configuration

Create `/etc/nginx/sites-available/kgms-erp.conf`:

```nginx
server {
    listen 80;
    server_name erp.kgmsenergy.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name erp.kgmsenergy.com;

    ssl_certificate     /etc/letsencrypt/live/erp.kgmsenergy.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/erp.kgmsenergy.com/privkey.pem;

    # Gzip Compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml image/svg+xml;

    # Static Frontend
    root /var/www/kgms-energy-erp/client/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # API Proxy
    location /api/ {
        proxy_pass http://127.0.0.1:5000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Uploads Storage
    location /uploads/ {
        proxy_pass http://127.0.0.1:5000/uploads/;
        proxy_set_header Host $host;
    }

    # Health check probe
    location /health {
        proxy_pass http://127.0.0.1:5000/health;
    }
}
```

---

## 7. Automated Backups & Disaster Recovery

Set up a daily cron job for MongoDB dumps:

```bash
# Add to crontab (runs at 02:00 AM daily)
0 2 * * * mongodump --uri="mongodb://localhost:27017/kgms_erp" --out="/var/backups/mongodb/$(date +\%F)" --gzip
```

---

## 8. Health Check & Monitoring

* **Health API:** `GET https://erp.kgmsenergy.com/health` returns status, timestamp, and environment.
* **Logs:** Winston writes formatted logs in `server/logs/` (or standard streams managed by PM2).

