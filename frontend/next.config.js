/** @type {import('next').NextConfig} */

// Detect if building for Android/Capacitor or Web
const isCapacitorBuild = process.env.CAPACITOR_BUILD === 'true';

const nextConfig = isCapacitorBuild ? {
  // Static export for Capacitor/Android
  output: 'export',
  trailingSlash: true,
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://10.0.2.2:8000',
  },
} : {
  // Standalone output for Docker/production web deployment
  output: 'standalone',
  trailingSlash: false,
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
  },
}

module.exports = nextConfig
