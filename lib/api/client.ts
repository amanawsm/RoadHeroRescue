/**
 * API Client with JWT Token Management
 * Handles token storage, refresh, and automatic injection
 */

import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000/api';
const TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

// Types
export interface TokenResponse {
  access: string;
  refresh?: string;
  user?: {
    id: string;
    email: string;
    phone?: string;
  };
}

export interface AuthResponse {
  status: 'success' | 'user_not_found' | 'error';
  data?: TokenResponse;
  message?: string;
}

// Create API instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Token Management
export const TokenManager = {
  async getAccessToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(TOKEN_KEY);
    } catch (error) {
      console.error('Error retrieving access token:', error);
      return null;
    }
  },

  async setAccessToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    } catch (error) {
      console.error('Error storing access token:', error);
    }
  },

  async getRefreshToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('Error retrieving refresh token:', error);
      return null;
    }
  },

  async setRefreshToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
    } catch (error) {
      console.error('Error storing refresh token:', error);
    }
  },

  async clearTokens(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('Error clearing tokens:', error);
    }
  },
};

// Request Interceptor - Add token to headers
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await TokenManager.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response Interceptor - Handle token refresh
let isRefreshing = false;
let failedQueue: Array<{ resolve: (value: any) => void; reject: (reason?: any) => void }> = [];

const processQueue = (error: AxiosError | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = await TokenManager.getRefreshToken();
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        const response = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, {
          refresh: refreshToken,
        });

        const { access } = response.data;
        await TokenManager.setAccessToken(access);

        originalRequest.headers.Authorization = `Bearer ${access}`;
        isRefreshing = false;
        processQueue(null, access);

        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError as AxiosError, null);
        await TokenManager.clearTokens();
        isRefreshing = false;
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// API Methods
export const AuthAPI = {
  /**
   * Send OTP to phone number
   */
  async sendOTP(phoneNumber: string): Promise<{ phone: string; expires_in: number }> {
    const response = await apiClient.post('/auth/send-otp/', {
      phone: phoneNumber,
    });
    return response.data;
  },

  /**
   * Verify OTP and get tokens
   */
  async verifyOTP(phoneNumber: string, otp: string): Promise<AuthResponse> {
    const response = await apiClient.post('/auth/verify-otp/', {
      phone: phoneNumber,
      otp,
    });
    return response.data;
  },

  /**
   * Create new user account
   */
  async signup(userData: {
    phone: string;
    first_name: string;
    last_name: string;
    date_of_birth: string;
    gender: string;
    street: string;
    city: string;
    state: string;
    zip_code: string;
  }): Promise<TokenResponse> {
    const response = await apiClient.post('/auth/signup/', userData);
    return response.data;
  },

  /**
   * Google OAuth login
   */
  async googleLogin(idToken: string): Promise<TokenResponse> {
    const response = await apiClient.post('/auth/google/', {
      id_token: idToken,
    });
    return response.data;
  },

  /**
   * Facebook OAuth login
   */
  async facebookLogin(accessToken: string): Promise<TokenResponse> {
    const response = await apiClient.post('/auth/facebook/', {
      access_token: accessToken,
    });
    return response.data;
  },

  /**
   * Email & password login
   */
  async emailLogin(email: string, password: string): Promise<TokenResponse> {
    const response = await apiClient.post('/auth/email-login/', {
      email,
      password,
    });
    return response.data;
  },

  /**
   * Request password reset
   */
  async requestPasswordReset(email: string): Promise<{ message: string }> {
    const response = await apiClient.post('/auth/password-reset/', {
      email,
    });
    return response.data;
  },

  /**
   * Logout (clear tokens)
   */
  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout/');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      await TokenManager.clearTokens();
    }
  },
};

export default apiClient;
