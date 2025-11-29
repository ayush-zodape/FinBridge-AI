/**
 * API Configuration for FinBridge AI
 * Handles different environments: Web dev, Web production, Android
 */

// =====================================================
// 🔧 PRODUCTION CONFIGURATION
// =====================================================
// Set your production server URL here for Android builds
// Example: 'http://YOUR_SERVER_IP:8000'
const PRODUCTION_API_URL = process.env.NEXT_PUBLIC_API_URL || '';
// =====================================================

// Detect if running in Capacitor (Android/iOS)
const isCapacitor = typeof window !== 'undefined' && 
  (window as any).Capacitor !== undefined;

// API base URL configuration
const getApiBaseUrl = (): string => {
  // For SSR
  if (typeof window === 'undefined') {
    return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  }
  
  // Check for environment variable (set during build)
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  
  // For Android app - check if production URL is configured
  if (isCapacitor) {
    // If production URL is set, use it
    if (PRODUCTION_API_URL && !PRODUCTION_API_URL.includes('YOUR_SERVER')) {
      return PRODUCTION_API_URL.startsWith('http') ? PRODUCTION_API_URL : `http://${PRODUCTION_API_URL}`;
    }
    // Otherwise use emulator localhost
    return 'http://10.0.2.2:8000';
  }
  
  // For web in development
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return 'http://localhost:8000';
  }
  
  // For web in production - use same host as frontend
  return `http://${window.location.hostname}:8000`;
};

export const API_BASE_URL = getApiBaseUrl();

/**
 * Make an API request with proper base URL handling
 */
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
  };
  
  // Add auth token if available
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('finbridge_token');
    if (token) {
      (defaultHeaders as any)['Authorization'] = `Bearer ${token}`;
    }
  }
  
  const response = await fetch(url, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(error.detail || `HTTP ${response.status}`);
  }
  
  return response.json();
}

// Convenience methods
export const api = {
  get: <T>(endpoint: string) => apiRequest<T>(endpoint, { method: 'GET' }),
  
  post: <T>(endpoint: string, data?: any) => 
    apiRequest<T>(endpoint, { 
      method: 'POST', 
      body: data ? JSON.stringify(data) : undefined 
    }),
  
  put: <T>(endpoint: string, data?: any) => 
    apiRequest<T>(endpoint, { 
      method: 'PUT', 
      body: data ? JSON.stringify(data) : undefined 
    }),
  
  delete: <T>(endpoint: string) => 
    apiRequest<T>(endpoint, { method: 'DELETE' }),
};

export default api;
