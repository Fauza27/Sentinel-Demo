// Mock Auth Service - No backend required
type LoginParams = {
  username: string;
  password: string;
};

type LoginResponse = {
  status?: string;
  message?: string;
  data?: {
    accessToken: string;
    refreshToken: string;
  };
};

type RefreshResponse = {
  status: string;
  data: {
    accessToken: string;
    refreshToken: string;
  };
};

// Fake JWT token that never expires (exp set to year 2099)
const FAKE_ACCESS_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoxLCJ1c2VybmFtZSI6Im9wZXJhdG9yMSIsInJvbGUiOiJvcGVyYXRvciIsImV4cCI6NDA4NjMzMjgwMH0.demo_signature';
const FAKE_REFRESH_TOKEN = 'refresh_demo_token_sentinel_2026';

export async function login(_params: LoginParams): Promise<LoginResponse> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  return {
    status: 'success',
    message: 'Login successful',
    data: {
      accessToken: FAKE_ACCESS_TOKEN,
      refreshToken: FAKE_REFRESH_TOKEN,
    },
  };
}

export async function refreshToken() {
  await new Promise(resolve => setTimeout(resolve, 200));

  localStorage.setItem('accessToken', FAKE_ACCESS_TOKEN);
  localStorage.setItem('refreshToken', FAKE_REFRESH_TOKEN);
  return { accessToken: FAKE_ACCESS_TOKEN, refreshToken: FAKE_REFRESH_TOKEN };
}

export async function logout(_refreshToken: string) {
  // No-op in demo mode
}

export function isTokenValid(_token: string): boolean {
  // Always valid in demo
  return true;
}

export function getAccessToken(): string | null {
  return localStorage.getItem('accessToken') || FAKE_ACCESS_TOKEN;
}

export function saveTokens(accessToken: string, refreshToken: string, remember = true) {
  try {
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem('accessToken', accessToken);
    storage.setItem('refreshToken', refreshToken);
  } catch (e) {
    console.warn('Unable to save tokens to storage', e);
  }
}

export function clearTokens() {
  try {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('refreshToken');
  } catch {
    // noop
  }
}
