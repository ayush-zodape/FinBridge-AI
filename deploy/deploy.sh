#!/bin/bash
# FinBridge AI - Quick Deploy Script
# Run this after setup-server.sh

set -e

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

APP_DIR="/opt/finbridge"
cd $APP_DIR

echo -e "${YELLOW}🚀 Deploying FinBridge AI...${NC}"

# Load environment variables
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
fi

# Stop existing containers
echo -e "${YELLOW}Stopping existing containers...${NC}"
docker-compose -f docker-compose.simple.yml down 2>/dev/null || true

# Build and start containers
echo -e "${YELLOW}Building and starting containers...${NC}"
docker-compose -f docker-compose.simple.yml up -d --build

# Wait for services to be ready
echo -e "${YELLOW}Waiting for services to start...${NC}"
sleep 10

# Check health
echo -e "${YELLOW}Checking service health...${NC}"
if curl -s http://localhost:8000/api/health > /dev/null; then
    echo -e "${GREEN}✅ Backend is healthy${NC}"
else
    echo -e "${RED}❌ Backend health check failed${NC}"
fi

if curl -s http://localhost:3000 > /dev/null; then
    echo -e "${GREEN}✅ Frontend is healthy${NC}"
else
    echo -e "${RED}❌ Frontend health check failed${NC}"
fi

# Seed initial data
echo -e "${YELLOW}Seeding initial data...${NC}"
docker exec finbridge-backend python -m app.seed_data 2>/dev/null || echo "Seed data may already exist"

SERVER_IP=$(curl -s ifconfig.me)

echo ""
echo -e "${GREEN}=========================================="
echo "🎉 FinBridge AI is now live!"
echo "=========================================="
echo ""
echo "🌐 Web App: http://$SERVER_IP:3000"
echo "🔌 API: http://$SERVER_IP:8000"
echo "📚 API Docs: http://$SERVER_IP:8000/docs"
echo ""
echo "📱 For Android App:"
echo "   Update API_URL in frontend/src/lib/api.ts to:"
echo "   http://$SERVER_IP:8000"
echo ""
echo "Demo Login:"
echo "   Email: priya@demo.finbridge.ai"
echo "   Password: demo123"
echo "==========================================${NC}"
