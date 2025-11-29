#!/bin/bash
# FinBridge AI - Build Production APK
# Run this after you have your server IP

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
FRONTEND_DIR="$PROJECT_DIR/frontend"

echo -e "${YELLOW}📱 Building Production APK for FinBridge AI${NC}"
echo ""

# Check if server IP is provided
if [ -z "$1" ]; then
    echo -e "${RED}❌ Error: Please provide your server IP${NC}"
    echo ""
    echo "Usage: ./deploy/build-production-apk.sh YOUR_SERVER_IP"
    echo "Example: ./deploy/build-production-apk.sh 143.198.123.45"
    exit 1
fi

SERVER_IP=$1
echo -e "${GREEN}Server IP: $SERVER_IP${NC}"

# Update API URL in frontend
echo -e "${YELLOW}Updating API URL...${NC}"
API_FILE="$FRONTEND_DIR/src/lib/api.ts"
sed -i "s|const PRODUCTION_API_URL = '.*';|const PRODUCTION_API_URL = 'http://$SERVER_IP:8000';|" "$API_FILE"
echo -e "${GREEN}✅ API URL updated to http://$SERVER_IP:8000${NC}"

# Build frontend for Android
cd "$FRONTEND_DIR"

echo -e "${YELLOW}Building Next.js for Android...${NC}"
CAPACITOR_BUILD=true npm run build

echo -e "${YELLOW}Syncing to Android...${NC}"
npx cap sync android

echo -e "${YELLOW}Building APK...${NC}"
cd android
./gradlew assembleDebug

# Copy APK to project root
APK_PATH="$FRONTEND_DIR/android/app/build/outputs/apk/debug/app-debug.apk"
OUTPUT_PATH="$PROJECT_DIR/FinBridge-production.apk"
cp "$APK_PATH" "$OUTPUT_PATH"

echo ""
echo -e "${GREEN}=========================================="
echo "🎉 Production APK Ready!"
echo "=========================================="
echo ""
echo "APK Location: $OUTPUT_PATH"
echo "API Server: http://$SERVER_IP:8000"
echo ""
echo "This APK will connect to your DigitalOcean server."
echo "Install it on any Android device to use FinBridge AI!"
echo "==========================================${NC}"
