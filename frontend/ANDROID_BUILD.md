# FinBridge AI - Android Build Guide

## Prerequisites

1. **Android Studio** - Download from https://developer.android.com/studio
2. **Java JDK 17** - Required for Android builds
3. **Node.js 18+** - Already installed

## Quick Build Commands

```bash
# 1. Build the Next.js app for static export
cd frontend
npm run build

# 2. Sync with Android
npx cap sync android

# 3. Open in Android Studio
npx cap open android
```

## Development Workflow

### Running on Emulator

1. Open Android Studio
2. Create an AVD (Android Virtual Device) if you don't have one:
   - Tools → Device Manager → Create Device
   - Choose "Pixel 6" or similar
   - Select API Level 33 (Android 13)

3. Run the backend server on your host machine:
   ```bash
   cd backend
   source ../.venv/bin/activate
   python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

4. The Android emulator uses `10.0.2.2` to access the host machine's `localhost`

5. Run the app from Android Studio (green play button)

### Running on Physical Device

1. Enable Developer Options on your phone:
   - Settings → About Phone → Tap "Build Number" 7 times
   - Settings → Developer Options → Enable USB Debugging

2. Connect via USB

3. For physical devices, you need to:
   - Either deploy your backend to a public server
   - Or use your computer's local IP address:
     ```bash
     # Find your IP
     ip addr show | grep "inet "
     
     # Update frontend/src/lib/api.ts with your IP
     # e.g., 'http://192.168.1.100:8000'
     ```

4. Rebuild and sync:
   ```bash
   npm run build
   npx cap sync android
   ```

5. Run from Android Studio

## Building APK for Distribution

### Debug APK (for testing)
```bash
cd frontend/android
./gradlew assembleDebug

# APK location:
# android/app/build/outputs/apk/debug/app-debug.apk
```

### Release APK (for distribution)
```bash
# Generate a keystore (one time)
keytool -genkey -v -keystore finbridge-release.keystore \
  -alias finbridge -keyalg RSA -keysize 2048 -validity 10000

# Build release APK
cd frontend/android
./gradlew assembleRelease

# APK location:
# android/app/build/outputs/apk/release/app-release.apk
```

## Live Reload (Development)

For faster development with live reload:

```bash
# Terminal 1: Run backend
cd backend
source ../.venv/bin/activate
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Terminal 2: Run Next.js dev server
cd frontend
npm run dev

# Update capacitor.config.ts to use live reload:
# Uncomment: url: 'http://10.0.2.2:3000'

# Then run on Android
npx cap run android
```

## Troubleshooting

### "Network Error" or "Connection Refused"
- Ensure backend is running with `--host 0.0.0.0`
- Check that `10.0.2.2:8000` is accessible from emulator
- Verify network_security_config.xml allows cleartext

### "App crashes on launch"
- Check Android Studio Logcat for errors
- Ensure all dependencies are synced: `npx cap sync android`

### "White screen"
- Clear app data and cache
- Rebuild: `npm run build && npx cap sync android`

## File Structure

```
frontend/
├── android/                    # Android project (generated)
│   ├── app/
│   │   ├── src/main/
│   │   │   ├── AndroidManifest.xml
│   │   │   ├── res/
│   │   │   │   ├── values/colors.xml
│   │   │   │   ├── values/styles.xml
│   │   │   │   └── xml/network_security_config.xml
│   │   │   └── assets/public/  # Your Next.js build
│   │   └── build.gradle
│   └── gradle/
├── capacitor.config.ts         # Capacitor configuration
├── out/                        # Next.js static export
└── src/
    └── lib/api.ts              # API configuration for Android
```

## Next Steps

1. Generate app icons using https://romannurik.github.io/AndroidAssetStudio/
2. Add push notifications with Firebase
3. Deploy backend to cloud (Railway, Render, etc.)
4. Publish to Google Play Store
