# 🚀 Deployment Guide

## Overview

This guide covers deployment options for the Nuxt 4 Starter Template to various platforms including Vercel, VPS servers, and other cloud providers.

## 📋 Prerequisites

- **Production database** (PostgreSQL)
- **Environment variables** configured
- **Domain name** (optional but recommended)

## 🔧 Environment Configuration

### Production Environment Variables

Create a `.env` file for production:

```env
# Database
DATABASE_URL=postgresql://username:password@hostname:5432/database_name

# Authentication
AUTH_SECRET=your-production-secret-key-here
AUTH_URL=https://yourdomain.com

# Email (Optional)
RESEND_API_KEY=your-resend-api-key
RESEND_FROM_EMAIL=your-email@yourdomain.com

# OAuth (Optional)
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret

# Production settings
NODE_ENV=production
```

## 🌐 Deployment Options

### Option 1: Vercel (Recommended)

#### 1. Prepare for Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login
```

#### 2. Configure for Vercel

**Update**: `nuxt.config.ts`

```typescript
export default defineNuxtConfig({
  // ... existing config
  nitro: {
    preset: 'vercel', // Add this for Vercel
  },
  runtimeConfig: {
    // Expose environment variables to server-side
    databaseUrl: process.env.DATABASE_URL,
    authSecret: process.env.AUTH_SECRET,
    authUrl: process.env.AUTH_URL,
  },
});
```

**Update**: `vercel.json`

```json
{
  "version": 2,
  "builds": [
    {
      "src": "nuxt.config.ts",
      "use": "@nuxtjs/vercel-builder"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/api/$1"
    }
  ],
  "env": {
    "DATABASE_URL": "@database-url",
    "AUTH_SECRET": "@auth-secret",
    "AUTH_URL": "@auth-url"
  }
}
```

#### 3. Deploy to Vercel

```bash
# Deploy
vercel --prod

# Or set up automatic deployments
vercel
```

#### 4. Vercel Dashboard Setup

1. **Connect repository** to Vercel
2. **Set environment variables** in Vercel dashboard:
   - `DATABASE_URL`
   - `AUTH_SECRET`
   - `AUTH_URL`
   - `RESEND_API_KEY` (if using email)
3. **Configure custom domains** (optional)
4. **Set up automatic deployments** from Git

### Option 2: VPS Deployment

#### 1. Server Requirements

- **Ubuntu 20.04+** or similar Linux distribution
- **Node.js 18+**
- **PostgreSQL 14+**
- **Nginx** (recommended) or similar web server
- **PM2** for process management

#### 2. Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js (using NodeSource)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib -y

# Install Nginx
sudo apt install nginx -y

# Install PM2 globally
npm install -g pm2
```

#### 3. Database Setup

```bash
# Create database user and database
sudo -u postgres psql

CREATE USER yourappuser WITH PASSWORD 'yourpassword';
CREATE DATABASE yourappdb OWNER yourappuser;
GRANT ALL PRIVILEGES ON DATABASE yourappdb TO yourappuser;
\q
```

#### 4. Application Setup

```bash
# Create application directory
sudo mkdir -p /var/www/yourapp
sudo chown -R $USER:$USER /var/www/yourapp

# Copy application files
cd /var/www/yourapp
# Copy your application files here

# Install dependencies
npm install --production

# Build application
npm run build

# Set up PM2 process
pm2 start npm --name "yourapp" -- run start
pm2 startup
pm2 save
```

#### 5. Nginx Configuration

**File**: `/etc/nginx/sites-available/yourapp`

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/yourapp /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### 6. SSL Certificate (Let's Encrypt)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### Option 3: Docker Deployment

#### 1. Create Dockerfile

**File**: `Dockerfile`

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application code
COPY . .

# Build application
RUN npm run build

# Expose port
EXPOSE 3000

# Start application
CMD ["npm", "start"]
```

#### 2. Create docker-compose.yml

**File**: `docker-compose.yml`

```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://user:password@db:5432/appdb
      - AUTH_SECRET=your-secret
      - AUTH_URL=https://yourdomain.com
    depends_on:
      - db

  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=appdb
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

#### 3. Deploy with Docker

```bash
# Build and start
docker-compose up -d

# View logs
docker-compose logs -f app

# Update application
docker-compose down
docker-compose up -d --build
```

## 🔒 Security Checklist

### Pre-Deployment

- [ ] **Environment variables** are set correctly
- [ ] **Database credentials** are secure
- [ ] **Auth secrets** are strong and unique
- [ ] **HTTPS enabled** (SSL certificate)
- [ ] **Database backups** configured

### Post-Deployment

- [ ] **Test all functionality** works in production
- [ ] **Check database connectivity**
- [ ] **Verify authentication** flows
- [ ] **Test email functionality** (if used)
- [ ] **Monitor application logs**

## 📊 Monitoring & Maintenance

### Application Monitoring

```bash
# Check PM2 status
pm2 status
pm2 logs yourapp
pm2 monit

# Restart application
pm2 restart yourapp
```

### Database Maintenance

```bash
# Backup database
pg_dump yourappdb > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore database
psql yourappdb < backup_file.sql
```

### Log Management

```bash
# View application logs
pm2 logs yourapp --lines 100

# View Nginx logs
sudo tail -f /var/log/nginx/yourapp_access.log
sudo tail -f /var/log/nginx/yourapp_error.log
```

## 🚨 Troubleshooting

### Common Issues

#### 1. Database Connection Issues

```bash
# Test database connection
psql -h hostname -U username -d database_name

# Check if PostgreSQL is running
sudo systemctl status postgresql
```

#### 2. Application Won't Start

```bash
# Check Node.js version
node --version

# Check if port is available
netstat -tlnp | grep :3000

# Check application logs
pm2 logs yourapp
```

#### 3. Authentication Issues

```bash
# Check environment variables
env | grep AUTH

# Verify database has required tables
psql -d yourappdb -c "\dt"
```

#### 4. Email Issues (Resend)

```bash
# Test email configuration
curl -X POST https://api.resend.com/emails \
  -H "Authorization: Bearer $RESEND_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "your-email@yourdomain.com",
    "to": "test@example.com",
    "subject": "Test Email",
    "html": "<p>Test email from your app</p>"
  }'
```

## 📈 Performance Optimization

### Production Optimizations

**Update**: `nuxt.config.ts`

```typescript
export default defineNuxtConfig({
  // ... existing config
  experimental: {
    payloadExtraction: false, // Reduce initial bundle size
  },
  nitro: {
    compressPublicAssets: true,
    minify: true,
  },
});
```

### Database Optimization

```sql
-- Add indexes for better performance
CREATE INDEX idx_expenses_user_id ON expenses(user_id);
CREATE INDEX idx_expenses_category ON expenses(category);
CREATE INDEX idx_expenses_created_at ON expenses(created_at);

-- Regular maintenance
VACUUM ANALYZE expenses;
```

## 🔄 CI/CD Pipeline

### GitHub Actions Example

**File**: `.github/workflows/deploy.yml`

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm run test

      - name: Build application
        run: npm run build

      - name: Deploy to Vercel
        uses: vercel/action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
```

## 📞 Support

### Getting Help

1. **Check logs** for error messages
2. **Verify environment variables** are set correctly
3. **Test database connectivity**
4. **Check application dependencies**

### Common Solutions

- **Port conflicts**: Change port in configuration
- **Database issues**: Verify connection string and permissions
- **Authentication problems**: Check AUTH_SECRET and AUTH_URL
- **Email failures**: Verify Resend API key and domain

---

**Need more help?** Check the troubleshooting section or create an issue.
