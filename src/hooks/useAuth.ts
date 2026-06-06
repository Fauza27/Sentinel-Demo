import { useState, useCallback, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  getAccessToken,
  getRefreshToken,
  setTokens,
  clearTokens,
  refreshAccessToken,
  isAuthenticated as checkIsAuthenticated,
} from '@/services/chatbotApi';

export interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface UseAuthReturn {
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (accessToken: string, refreshToken?: string) => void;
  logout: (message?: string) => void;
  checkAuth: () => Promise<boolean>;
  clearError: () => void;
}

const REDIRECT_THREAD_KEY = 'chatbot_redirect_thread';
const AUTH_MESSAGE_KEY = 'auth_message';

export function saveThreadForRedirect(threadId: string | null): void {
  if (threadId) {
    sessionStorage.setItem(REDIRECT_THREAD_KEY, threadId);
  }
}

export function getAndClearRedirectThread(): string | null {
  const threadId = sessionStorage.getItem(REDIRECT_THREAD_KEY);
  sessionStorage.removeItem(REDIRECT_THREAD_KEY);
  return threadId;
}

export function saveAuthMessage(message: string): void {
  sessionStorage.setItem(AUTH_MESSAGE_KEY, message);
}

export function getAndClearAuthMessage(): string | null {
  const message = sessionStorage.getItem(AUTH_MESSAGE_KEY);
  sessionStorage.removeItem(AUTH_MESSAGE_KEY);
  return message;
}

export function useAuth(): UseAuthReturn {
  const navigate = useNavigate();
  const location = useLocation();

  const [state, setState] = useState<AuthState>({
    isAuthenticated: checkIsAuthenticated(),
    isLoading: true,
    error: null,
  });

  const checkAuth = useCallback(async (): Promise<boolean> => {
    setState((prev) => ({ ...prev, isLoading: true }));

    const accessToken = getAccessToken();

    if (accessToken) {
      setState({
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
      return true;
    }

    const refreshToken = getRefreshToken();

    if (refreshToken) {
      try {
        const newToken = await refreshAccessToken();
        if (newToken) {
          setState({
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
          return true;
        }
      } catch {
        clearTokens();
      }
    }

    setState({
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
    return false;
  }, []);

  const login = useCallback((accessToken: string, refreshToken?: string) => {
    setTokens(accessToken, refreshToken);
    setState({
      isAuthenticated: true,
      isLoading: false,
      error: null,
    });
  }, []);

  const logout = useCallback((message?: string) => {
    clearTokens();

    if (message) {
      saveAuthMessage(message);
    }

    setState({
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });

    const returnUrl = location.pathname !== '/login' ? location.pathname : undefined;
    navigate('/login', {
      state: { returnUrl, message },
      replace: true,
    });
  }, [navigate, location.pathname]);

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return useMemo(() => ({
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    error: state.error,
    login,
    logout,
    checkAuth,
    clearError,
  }), [state, login, logout, checkAuth, clearError]);
}

export default useAuth;
