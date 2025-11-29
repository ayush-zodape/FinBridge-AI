# 🚀 FinBridge AI - DigitalOcean Deployment Guide

## Overview
This guide will help you deploy FinBridge AI to DigitalOcean, making it accessible worldwide on both web and Android.

**Estimated Cost:** $6-12/month (well within your $200 credits!)
**Time Required:** ~15 minutes

---

## Step 1: Create a DigitalOcean Droplet

1. **Log in to DigitalOcean**: https://cloud.digitalocean.com

2. **Create Droplet**:
   - Click "Create" → "Droplets"
   - **Region**: Choose one close to your users
     - For India: Singapore or Bangalore
   - **Image**: Ubuntu 22.04 (LTS) x64
   - **Size**: Basic → Regular → $6/month (1GB RAM, 1 vCPU)
     - Or $12/month (2GB RAM) for better performance
   - **Authentication**: SSH Key (recommended) or Password
   - **Hostname**: `finbridge-server`

3. **Note your Droplet IP**: e.g., `143.198.xxx.xxx`

---

## Step 2: Prepare Deployment Package (On Your Local Machine)

```bash
# Navigate to project directory
cd "/home/ayush/Projects/Mumbai Hacks D Day | FinBridge AI"

# Build deployment package
./deploy/build-for-upload.sh
```

This creates `finbridge-deploy.tar.gz` in your project directory.

---

## Step 3: Upload to Your Droplet

```bash
# Replace YOUR_DROPLET_IP with your actual IP
scp finbridge-deploy.tar.gz root@YOUR_DROPLET_IP:/opt/
```

Example:
```bash
scp finbridge-deploy.tar.gz root@143.198.123.45:/opt/
```

---

## Step 4: Deploy on the Server

### Connect to your Droplet:
```bash
ssh root@YOUR_DROPLET_IP
```

### Run setup and deployment:
```bash
# Extract files
cd /opt
mkdir -p finbridge
tar -xzvf finbridge-deploy.tar.gz -C finbridge
cd finbridge

# Make scripts executable
chmod +x deploy/*.sh

# Setup server (installs Docker, etc.)
./deploy/setup-server.sh

# Deploy the application
./deploy/deploy.sh
```

---

## Step 5: Verify Deployment

After deployment completes, access your app:

- **Web App**: `http://YOUR_DROPLET_IP:3000`
- **API**: `http://YOUR_DROPLET_IP:8000`
- **API Docs**: `http://YOUR_DROPLET_IP:8000/docs`

**Demo Login**:
- Email: `priya@demo.finbridge.ai`
- Password: `demo123`

---

## Step 6: Build Android APK for Production

On your local machine:

```bash
cd "/home/ayush/Projects/Mumbai Hacks D Day | FinBridge AI"

# Build APK with your server IP
./deploy/build-production-apk.sh YOUR_DROPLET_IP
```

Example:
```bash
./deploy/build-production-apk.sh 143.198.123.45
```

This creates `FinBridge-production.apk` that connects to your server!

---

## Optional: Add Custom Domain & SSL

### 1. Get a domain (optional but recommended)
- Namecheap, GoDaddy, or Google Domains
- ~$10-15/year for a .com domain

### 2. Point domain to your Droplet
- Add an A record: `@` → `YOUR_DROPLET_IP`
- Add an A record: `www` → `YOUR_DROPLET_IP`

### 3. Enable SSL with Let's Encrypt
```bash
# SSH into your server
ssh root@YOUR_DROPLET_IP

cd /opt/finbridge

# Install certbot
apt-get install certbot -y

# Get certificate (replace with your domain)
certbot certonly --standalone -d yourdomain.com -d www.yourdomain.com

# Update nginx config with your domain
nano nginx/nginx.conf
# Uncomment the HTTPS server block and update domain

# Restart with full docker-compose
docker-compose down
docker-compose up -d
```

---

## Useful Commands

### On the Server:

```bash
# View logs
docker-compose logs -f

# Restart services
docker-compose restart

# Stop services
docker-compose down

# Update and redeploy
docker-compose down
docker-compose up -d --build

# Check container status
docker ps

# View backend logs
docker logs finbridge-backend -f

# View frontend logs
docker logs finbridge-frontend -f
```

---

## Cost Breakdown

| Resource | Cost/Month |
|----------|-----------|
| Basic Droplet (1GB) | $6 |
| Backups (optional) | $1.20 |
| Domain (optional) | ~$1 |
| **Total** | **$6-8/month** |

With $200 credits, you can run for **25+ months** free!

---

## Troubleshooting

### App not loading?
```bash
# Check if containers are running
docker ps

# Check logs for errors
docker-compose logs
```

### Android app can't connect?
1. Make sure you built the APK with the correct server IP
2. Ensure port 8000 is accessible (check firewall)

```bash
# On server, check firewall
ufw status
ufw allow 8000
ufw allow 3000
```

### Database issues?
```bash
# Reseed data
docker exec finbridge-backend python -m app.seed_data
```

---

## Architecture on DigitalOcean

```
┌─────────────────────────────────────────────────────────┐
│                  DigitalOcean Droplet                   │
│                  (Ubuntu 22.04 LTS)                     │
│                                                         │
│  ┌─────────────────┐    ┌─────────────────┐            │
│  │    Frontend     │    │     Backend     │            │
│  │   (Next.js)     │    │   (FastAPI)     │            │
│  │   Port 3000     │───▶│   Port 8000     │            │
│  └─────────────────┘    └─────────────────┘            │
│           │                      │                      │
│           │                      ▼                      │
│           │              ┌─────────────────┐            │
│           │              │    SQLite DB    │            │
│           │              │   (Persistent)  │            │
│           │              └─────────────────┘            │
│           │                                             │
│           ▼                                             │
│  ┌─────────────────────────────────────────┐           │
│  │              Nginx (Optional)            │           │
│  │         Reverse Proxy + SSL              │           │
│  │              Port 80/443                 │           │
│  └─────────────────────────────────────────┘           │
│                                                         │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
     ┌──────────────────────────────────────┐
     │            Users Access              │
     │  • Web: http://YOUR_IP:3000          │
     │  • Android: FinBridge-production.apk │
     └──────────────────────────────────────┘
```

---

## Quick Reference

| Item | Value |
|------|-------|
| Web URL | `http://YOUR_DROPLET_IP:3000` |
| API URL | `http://YOUR_DROPLET_IP:8000` |
| API Docs | `http://YOUR_DROPLET_IP:8000/docs` |
| Demo Email | `priya@demo.finbridge.ai` |
| Demo Password | `demo123` |
| SSH | `ssh root@YOUR_DROPLET_IP` |

---

## Need Help?

- DigitalOcean Docs: https://docs.digitalocean.com
- Docker Docs: https://docs.docker.com
- Next.js Deployment: https://nextjs.org/docs/deployment

---

🎉 **Congratulations!** Your FinBridge AI is now live and accessible worldwide!
