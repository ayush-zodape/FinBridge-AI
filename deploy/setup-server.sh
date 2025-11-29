#!/bin/bash
# FinBridge AI - DigitalOcean Deployment Script
# Run this on your DigitalOcean droplet

set -e

echo "🚀 FinBridge AI - DigitalOcean Deployment"
echo "=========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
APP_DIR="/opt/finbridge"
REPO_URL="https://github.com/YOUR_USERNAME/finbridge-ai.git"  # Update this!

# Check if running as root
if [ "$EUID" -ne 0 ]; then
    echo -e "${RED}Please run as root (use sudo)${NC}"
    exit 1
fi

echo -e "${YELLOW}Step 1: Updating system...${NC}"
apt-get update && apt-get upgrade -y

echo -e "${YELLOW}Step 2: Installing Docker...${NC}"
if ! command -v docker &> /dev/null; then
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    rm get-docker.sh
    systemctl enable docker
    systemctl start docker
    echo -e "${GREEN}Docker installed successfully!${NC}"
else
    echo -e "${GREEN}Docker already installed.${NC}"
fi

echo -e "${YELLOW}Step 3: Installing Docker Compose...${NC}"
if ! command -v docker-compose &> /dev/null; then
    curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose
    echo -e "${GREEN}Docker Compose installed successfully!${NC}"
else
    echo -e "${GREEN}Docker Compose already installed.${NC}"
fi

echo -e "${YELLOW}Step 4: Setting up application directory...${NC}"
mkdir -p $APP_DIR
cd $APP_DIR

# Get server IP
SERVER_IP=$(curl -s ifconfig.me)
echo -e "${GREEN}Server IP: $SERVER_IP${NC}"

echo -e "${YELLOW}Step 5: Creating environment file...${NC}"
cat > .env << EOF
# FinBridge AI Production Environment
SERVER_IP=$SERVER_IP
JWT_SECRET=$(openssl rand -hex 32)
CORS_ORIGINS=http://$SERVER_IP:3000,http://$SERVER_IP,https://$SERVER_IP
API_URL=http://$SERVER_IP:8000
DATABASE_URL=sqlite:///./data/finbridge.db
NODE_ENV=production
EOF

echo -e "${GREEN}Environment file created!${NC}"
echo -e "${YELLOW}Your server IP is: ${GREEN}$SERVER_IP${NC}"

echo ""
echo -e "${GREEN}=========================================="
echo "✅ Server setup complete!"
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. Copy your project files to $APP_DIR"
echo "2. Run: docker-compose -f docker-compose.simple.yml up -d --build"
echo "3. Access your app at: http://$SERVER_IP:3000"
echo ""
echo "For production with domain & SSL:"
echo "1. Point your domain to IP: $SERVER_IP"
echo "2. Update nginx/nginx.conf with your domain"
echo "3. Run: docker-compose up -d --build"
echo "==========================================${NC}"
