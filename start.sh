#!/bin/bash

# FinBridge AI Startup Script
# This script starts both backend and frontend services

PROJECT_DIR="/home/ayush/Projects/Mumbai Hacks D Day | FinBridge AI"
VENV_PYTHON="$PROJECT_DIR/.venv/bin/python"

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}🚀 Starting FinBridge AI...${NC}"

# Kill any existing processes on the ports
echo "Cleaning up existing processes..."
pkill -f "uvicorn app.main:app" 2>/dev/null
pkill -f "next dev" 2>/dev/null
sleep 2

# Start Backend
echo -e "${GREEN}Starting Backend on port 8000...${NC}"
cd "$PROJECT_DIR/backend"
nohup "$VENV_PYTHON" -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 > /tmp/finbridge-backend.log 2>&1 &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"

# Wait for backend to be ready
sleep 3

# Start Frontend
echo -e "${GREEN}Starting Frontend on port 3000...${NC}"
cd "$PROJECT_DIR/frontend"
nohup npm run dev > /tmp/finbridge-frontend.log 2>&1 &
FRONTEND_PID=$!
echo "Frontend PID: $FRONTEND_PID"

# Wait for frontend to be ready
sleep 5

# Check if services are running
echo ""
echo -e "${YELLOW}Checking services...${NC}"

if curl -s http://localhost:8000/docs > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Backend is running at http://localhost:8000${NC}"
else
    echo "❌ Backend failed to start. Check /tmp/finbridge-backend.log"
fi

if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Frontend is running at http://localhost:3000${NC}"
else
    echo "❌ Frontend failed to start. Check /tmp/finbridge-frontend.log"
fi

echo ""
echo -e "${GREEN}🎉 FinBridge AI is ready!${NC}"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:8000"
echo "   API Docs: http://localhost:8000/docs"
echo ""
echo "To stop services: pkill -f 'uvicorn|next dev'"
echo "Backend logs: tail -f /tmp/finbridge-backend.log"
echo "Frontend logs: tail -f /tmp/finbridge-frontend.log"
