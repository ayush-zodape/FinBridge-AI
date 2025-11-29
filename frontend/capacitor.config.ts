import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ai.finbridge.app',
  appName: 'FinBridge AI',
  webDir: 'out',
  
  // Android specific settings
  android: {
    allowMixedContent: true, // Allow HTTP for local development
    captureInput: true,
    webContentsDebuggingEnabled: true, // Enable Chrome DevTools debugging
  },
  
  // Server config for development
  server: {
    // For development, you can use this to connect to your local server
    // url: 'http://10.0.2.2:3000',
    cleartext: true, // Allow HTTP connections
    androidScheme: 'https',
  },
  
  // Plugins configuration
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#3b82f6',
      showSpinner: true,
      spinnerColor: '#10b981',
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#3b82f6',
    },
    Keyboard: {
      resize: 'body',
      resizeOnFullScreen: true,
    },
  },
};

export default config;
