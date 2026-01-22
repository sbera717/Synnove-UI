import axios from 'axios';
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL, STORAGE_KEYS, ROUTES } from './constants';
import type { ApiResponse, ApiError } from '../types/api';

// Create axios instance
export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Helper to extract error message from common API error formats
const extractErrorMessage = (error: any): string => {
  const response = error.response;

  if (response?.data) {
    // 1. Check for 'message' field (most common)
    if (response.data.message) return response.data.message;
    // 2. Check for 'error' field
    if (response.data.error) return response.data.error;
    // 3. Check for 'details' field
    if (response.data.details) return response.data.details;
    // 4. If data is a string itself
    if (typeof response.data === 'string') return response.data;
    // 5. If it's an object but we don't recognize the fields, use the response status text
    if (response.statusText) return response.statusText;
  }

  // 6. Network error or other Axios error
  if (error.code === 'ECONNABORTED') return 'Request timed out. Please try again.';
  if (error.message === 'Network Error') return 'Network error. Please check your internet connection.';

  return error.message || 'An unexpected error occurred';
};

// Response interceptor to handle errors and token expiration
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error) => {
    const { response } = error;
    const message = extractErrorMessage(error);

    if (response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);

      // Redirect to login page
      if (window.location.pathname !== ROUTES.LOGIN) {
        window.location.href = ROUTES.LOGIN;
      }
    }

    const isServerIssue = !response || response.status >= 500 || response.status === 0;

    if (response?.status === 403) {
      // Don't auto-logout for 403, as it might just be a permission issue for one endpoint
      // and not a session expiration. Format the error so the UI can show it.
      console.error('Forbidden (403) error details:', {
        url: response.config?.url,
        data: response.data,
        headers: response.headers
      });

      const apiError: ApiError = {
        message: message || "Access denied (403). You don't have permission to use this feature.",
        status: 403,
        code: response?.data?.code,
      };
      return Promise.reject(apiError);
    }

    if (isServerIssue && window.location.pathname !== ROUTES.SERVER_ERROR) {
      const statusCode = response?.status || 'unreachable';

      sessionStorage.setItem('lastServerErrorCode', String(statusCode));
      sessionStorage.setItem('lastServerErrorMessage', message);

      window.location.href = ROUTES.SERVER_ERROR;
    }

    // Format error for consistent handling
    const apiError: ApiError = {
      message: message,
      status: response?.status || 0,
      code: response?.data?.code,
    };

    return Promise.reject(apiError);
  }
);

// Helper function to handle API responses
export const handleApiResponse = <T>(response: AxiosResponse<ApiResponse<T>>): T => {
  // Check if response has the expected format with success field
  if (response.data && typeof response.data === 'object' && 'success' in response.data) {
    if (response.data.success) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'API request failed');
  }

  // If response doesn't have success field, assume it's the direct data
  return response.data as T;
};

export default api;
