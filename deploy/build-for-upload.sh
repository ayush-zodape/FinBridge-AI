#!/bin/bash
# FinBridge AI - Local Build & Upload Script
# Run this on your local machine to prepare files for upload

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
BUILD_DIR="$PROJECT_DIR/dist-deploy"

echo -e "${YELLOW}📦 Preparing FinBridge AI for deployment...${NC}"

# Clean previous build
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR"

# Copy necessary files
echo -e "${YELLOW}Copying files...${NC}"

# Backend
mkdir -p "$BUILD_DIR/backend"
cp -r "$PROJECT_DIR/backend/app" "$BUILD_DIR/backend/"
cp "$PROJECT_DIR/backend/requirements.txt" "$BUILD_DIR/backend/"
cp "$PROJECT_DIR/backend/Dockerfile" "$BUILD_DIR/backend/"

# Frontend
mkdir -p "$BUILD_DIR/frontend"
cp -r "$PROJECT_DIR/frontend/src" "$BUILD_DIR/frontend/"
cp -r "$PROJECT_DIR/frontend/public" "$BUILD_DIR/frontend/" 2>/dev/null || true
cp "$PROJECT_DIR/frontend/package.json" "$BUILD_DIR/frontend/"
cp "$PROJECT_DIR/frontend/package-lock.json" "$BUILD_DIR/frontend/" 2>/dev/null || true
cp "$PROJECT_DIR/frontend/next.config.js" "$BUILD_DIR/frontend/"
cp "$PROJECT_DIR/frontend/tailwind.config.ts" "$BUILD_DIR/frontend/"
cp "$PROJECT_DIR/frontend/postcss.config.js" "$BUILD_DIR/frontend/"
cp "$PROJECT_DIR/frontend/tsconfig.json" "$BUILD_DIR/frontend/"
cp "$PROJECT_DIR/frontend/next-env.d.ts" "$BUILD_DIR/frontend/"
cp "$PROJECT_DIR/frontend/Dockerfile" "$BUILD_DIR/frontend/"

# Docker configs
cp "$PROJECT_DIR/docker-compose.yml" "$BUILD_DIR/"
cp "$PROJECT_DIR/docker-compose.simple.yml" "$BUILD_DIR/"

# Nginx
mkdir -p "$BUILD_DIR/nginx"
cp -r "$PROJECT_DIR/nginx/"* "$BUILD_DIR/nginx/"

# Deploy scripts
mkdir -p "$BUILD_DIR/deploy"
cp "$PROJECT_DIR/deploy/setup-server.sh" "$BUILD_DIR/deploy/"
cp "$PROJECT_DIR/deploy/deploy.sh" "$BUILD_DIR/deploy/"

# Create tarball
echo -e "${YELLOW}Creating deployment archive...${NC}"
cd "$BUILD_DIR"
tar -czvf ../finbridge-deploy.tar.gz .

echo ""
echo -e "${GREEN}=========================================="
echo "✅ Deployment package ready!"
echo "=========================================="
echo ""
echo "Archive: $PROJECT_DIR/finbridge-deploy.tar.gz"
echo ""
echo "To deploy to DigitalOcean:"
echo ""
echo "1. Create a Droplet on DigitalOcean:"
echo "   - Ubuntu 22.04 LTS"
echo "   - Basic Plan: \$6/month (1GB RAM, 1 vCPU)"
echo "   - Choose a datacenter (Singapore for India users)"
echo ""
echo "2. Upload the archive:"
echo "   scp $PROJECT_DIR/finbridge-deploy.tar.gz root@YOUR_DROPLET_IP:/opt/"
echo ""
echo "3. SSH into your droplet:"
echo "   ssh root@YOUR_DROPLET_IP"
echo ""
echo "4. Extract and deploy:"
echo "   cd /opt && mkdir -p finbridge && tar -xzvf finbridge-deploy.tar.gz -C finbridge"
echo "   cd finbridge && chmod +x deploy/*.sh"
echo "   ./deploy/setup-server.sh"
echo "   ./deploy/deploy.sh"
echo ""
echo "==========================================${NC}"
