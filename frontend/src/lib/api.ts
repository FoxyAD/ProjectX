/**
 * API Client
 * Centralized Axios configuration for backend API calls
 */

import axios, { AxiosError } from 'axios';
import { logger } from './logger';

// API URL configuration
// Development: http://localhost:3000/api/v1
// Production: https://api.velled.com/api/v1 (set via NEXT_PUBLIC_API_URL)
const getApiUrl = () => {
  // Client-side (browser)
  if (typeof window !== 'undefined') {
    return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';
  }
  // Server-side (SSR in Docker)
  return 'http://backend:3000/api/v1';
};

const apiLogger = logger.createScoped('API');

export const api = axios.create({
  baseURL: getApiUrl(),
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor
// Note: Tokens are now in httpOnly cookies per SECURITY_PLAN.md line 8
// Cookies are sent automatically with withCredentials: true
api.interceptors.request.use(
  (config) => {
    apiLogger.debug(`${config.method?.toUpperCase()} ${config.url}`, {
      params: config.params,
    });
    return config;
  },
  (error) => {
    apiLogger.error('Request interceptor error', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    apiLogger.debug(`Response ${response.status}`, {
      url: response.config.url,
      status: response.status,
    });
    return response;
  },
  (error: AxiosError) => {
    const status = error.response?.status;
    const url = error.config?.url;
    
    apiLogger.error(`API Error ${status}`, error, {
      url,
      status,
      data: error.response?.data,
    });

    if (status === 401) {
      apiLogger.warn('Unauthorized - session expired');
      // Token is in httpOnly cookie, will be cleared by backend on logout
      // or will expire naturally
    }
    return Promise.reject(error);
  }
);

export default api;
