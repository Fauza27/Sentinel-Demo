import { refreshToken, clearTokens, getAccessToken, isTokenValid } from '@/services/api/auth';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://predictive-maintenance-api-165078165032.us-central1.run.app';

export const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  let token = getAccessToken();

  if (token && !isTokenValid(token)) {
    try {
      const newTokens = await refreshToken();
      token = newTokens.accessToken;
    } catch {
      clearTokens();
      window.location.href = '/login';
      throw new Error('Session expired');
    }
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  if (response.status === 401) {
    try {
      const newTokens = await refreshToken();
      return fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${newTokens.accessToken}`,
          ...options.headers,
        },
      });
    } catch {
      clearTokens();
      window.location.href = '/login';
      throw new Error('Session expired');
    }
  }

  return response;
};
