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
api.interceptors.request.use(
  (config) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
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
      apiLogger.warn('Unauthorized - clearing token');
      if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
