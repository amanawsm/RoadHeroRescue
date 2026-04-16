/**
 * Authentication Context
 * Manages global auth state and provides auth-related functions
 */

import React, { createContext, useCallback, useEffect, useReducer } from 'react';
import { AuthAPI, TokenManager, TokenResponse } from '../api/client';

export interface User {
  id: string;
  email?: string;
  phone?: string;
  first_name?: string;
  last_name?: string;
  date_of_birth?: string;
  gender?: string;
  street?: string;
  city?: string;
  state?: string;
  zip_code?: string;
}

export interface AuthState {
  isLoading: boolean;
  isSignout: boolean;
  userToken: string | null;
  user: User | null;
  error: string | null;
  otpSent: boolean;
  otpPhone: string | null;
}

export type AuthAction =
  | { type: 'RESTORE_TOKEN'; payload: string | null }
  | { type: 'SIGN_IN_START' }
  | { type: 'SIGN_IN_SUCCESS'; payload: TokenResponse }
  | { type: 'SIGN_IN_ERROR'; payload: string }
  | { type: 'SIGN_OUT' }
  | { type: 'OTP_SENT'; payload: string }
  | { type: 'OTP_VERIFIED'; payload: TokenResponse }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'CLEAR_ERROR' };

const initialState: AuthState = {
  isLoading: true,
  isSignout: false,
  userToken: null,
  user: null,
  error: null,
  otpSent: false,
  otpPhone: null,
};

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'RESTORE_TOKEN':
      return {
        ...state,
        userToken: action.payload,
        isLoading: false,
      };
    case 'SIGN_IN_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    case 'SIGN_IN_SUCCESS':
      return {
        ...state,
        isLoading: false,
        userToken: action.payload.access,
        user: action.payload.user || null,
        otpSent: false,
      };
    case 'SIGN_IN_ERROR':
      return {
        ...state,
        isLoading: false,
        error: action.payload,
      };
    case 'SIGN_OUT':
      return {
        ...state,
        isSignout: true,
        userToken: null,
        user: null,
        otpSent: false,
        otpPhone: null,
      };
    case 'OTP_SENT':
      return {
        ...state,
        otpSent: true,
        otpPhone: action.payload,
        error: null,
      };
    case 'OTP_VERIFIED':
      return {
        ...state,
        userToken: action.payload.access,
        user: action.payload.user || null,
        otpSent: false,
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    default:
      return state;
  }
}

export interface AuthContextType {
  state: AuthState;
  sendOTP: (phoneNumber: string) => Promise<void>;
  verifyOTP: (otp: string) => Promise<'success' | 'user_not_found'>;
  signup: (userData: {
    phone: string;
    first_name: string;
    last_name: string;
    date_of_birth: string;
    gender: string;
    street: string;
    city: string;
    state: string;
    zip_code: string;
  }) => Promise<void>;
  googleLogin: (idToken: string) => Promise<void>;
  facebookLogin: (accessToken: string) => Promise<void>;
  emailLogin: (email: string, password: string) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Bootstrap async data when launching the app
  useEffect(() => {
    const bootstrapAsync = async () => {
      try {
        const token = await TokenManager.getAccessToken();
        dispatch({ type: 'RESTORE_TOKEN', payload: token });
      } catch (e) {
        console.error('Failed to restore token:', e);
        dispatch({ type: 'RESTORE_TOKEN', payload: null });
      }
    };

    bootstrapAsync();
  }, []);

  const sendOTP = useCallback(async (phoneNumber: string) => {
    dispatch({ type: 'SIGN_IN_START' });
    try {
      await AuthAPI.sendOTP(phoneNumber);
      dispatch({ type: 'OTP_SENT', payload: phoneNumber });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to send OTP';
      dispatch({ type: 'SIGN_IN_ERROR', payload: message });
      throw error;
    }
  }, []);

  const verifyOTP = useCallback(
    async (otp: string): Promise<'success' | 'user_not_found'> => {
      dispatch({ type: 'SIGN_IN_START' });
      try {
        if (!state.otpPhone) throw new Error('No phone number set');

        const response = await AuthAPI.verifyOTP(state.otpPhone, otp);

        if (response.status === 'user_not_found') {
          dispatch({ type: 'CLEAR_ERROR' });
          return 'user_not_found';
        }

        if (response.data) {
          await TokenManager.setAccessToken(response.data.access);
          if (response.data.refresh) {
            await TokenManager.setRefreshToken(response.data.refresh);
          }
          dispatch({ type: 'OTP_VERIFIED', payload: response.data });
          return 'success';
        }

        throw new Error('Invalid OTP response');
      } catch (error: any) {
        const message = error.response?.data?.message || 'Failed to verify OTP';
        dispatch({ type: 'SIGN_IN_ERROR', payload: message });
        throw error;
      }
    },
    [state.otpPhone]
  );

  const signup = useCallback(
    async (userData: {
      phone: string;
      first_name: string;
      last_name: string;
      date_of_birth: string;
      gender: string;
      street: string;
      city: string;
      state: string;
      zip_code: string;
    }) => {
      dispatch({ type: 'SIGN_IN_START' });
      try {
        const response = await AuthAPI.signup(userData);
        await TokenManager.setAccessToken(response.access);
        if (response.refresh) {
          await TokenManager.setRefreshToken(response.refresh);
        }
        dispatch({ type: 'SIGN_IN_SUCCESS', payload: response });
      } catch (error: any) {
        const message = error.response?.data?.message || 'Failed to create account';
        dispatch({ type: 'SIGN_IN_ERROR', payload: message });
        throw error;
      }
    },
    []
  );

  const googleLogin = useCallback(async (idToken: string) => {
    dispatch({ type: 'SIGN_IN_START' });
    try {
      const response = await AuthAPI.googleLogin(idToken);
      await TokenManager.setAccessToken(response.access);
      if (response.refresh) {
        await TokenManager.setRefreshToken(response.refresh);
      }
      dispatch({ type: 'SIGN_IN_SUCCESS', payload: response });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Google login failed';
      dispatch({ type: 'SIGN_IN_ERROR', payload: message });
      throw error;
    }
  }, []);

  const facebookLogin = useCallback(async (accessToken: string) => {
    dispatch({ type: 'SIGN_IN_START' });
    try {
      const response = await AuthAPI.facebookLogin(accessToken);
      await TokenManager.setAccessToken(response.access);
      if (response.refresh) {
        await TokenManager.setRefreshToken(response.refresh);
      }
      dispatch({ type: 'SIGN_IN_SUCCESS', payload: response });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Facebook login failed';
      dispatch({ type: 'SIGN_IN_ERROR', payload: message });
      throw error;
    }
  }, []);

  const emailLogin = useCallback(async (email: string, password: string) => {
    dispatch({ type: 'SIGN_IN_START' });
    try {
      const response = await AuthAPI.emailLogin(email, password);
      await TokenManager.setAccessToken(response.access);
      if (response.refresh) {
        await TokenManager.setRefreshToken(response.refresh);
      }
      dispatch({ type: 'SIGN_IN_SUCCESS', payload: response });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Email login failed';
      dispatch({ type: 'SIGN_IN_ERROR', payload: message });
      throw error;
    }
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    dispatch({ type: 'SIGN_IN_START' });
    try {
      await AuthAPI.requestPasswordReset(email);
      dispatch({ type: 'CLEAR_ERROR' });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to request password reset';
      dispatch({ type: 'SIGN_IN_ERROR', payload: message });
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    dispatch({ type: 'SIGN_IN_START' });
    try {
      await AuthAPI.logout();
      dispatch({ type: 'SIGN_OUT' });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Logout failed';
      dispatch({ type: 'SIGN_IN_ERROR', payload: message });
      throw error;
    }
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const value: AuthContextType = {
    state,
    sendOTP,
    verifyOTP,
    signup,
    googleLogin,
    facebookLogin,
    emailLogin,
    requestPasswordReset,
    logout,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
