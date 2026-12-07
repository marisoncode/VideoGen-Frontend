// Intelligent API URL resolver
// On Vercel / production, it automatically targets your live Render backend
const isProduction = typeof window !== 'undefined' && (
  window.location.hostname.includes('vercel.app') ||
  window.location.hostname.includes('render.com') ||
  import.meta.env.PROD
);

export const API_BASE = (
  import.meta.env.VITE_API_URL ||
  (isProduction ? 'https://videogen-backend-ajn7.onrender.com' : '')
).replace(/\/+$/, '');

export function apiUrl(endpoint) {
  if (!endpoint) return '';
  if (endpoint.startsWith('http://') || endpoint.startsWith('https://') || endpoint.startsWith('data:')) {
    return endpoint;
  }
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_BASE}${cleanEndpoint}`;
}

const TOKEN_KEY = 'videogen_auth_token';
const USER_KEY = 'videogen_auth_user';

export function getAuthToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token) {
  if (typeof window === 'undefined') return;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function getStoredUser() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user) {
  if (typeof window === 'undefined') return;
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  else localStorage.removeItem(USER_KEY);
}

export function clearAuthSession() {
  setAuthToken(null);
  setStoredUser(null);
}

// Automatically attach Bearer token to all internal /api/ requests and broadcast 401s
if (typeof window !== 'undefined' && !window.__videogenFetchWrapped) {
  window.__videogenFetchWrapped = true;
  const origFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    const urlStr = typeof input === 'string' ? input : (input?.url || '');
    const isApiCall = urlStr.startsWith('/api/') || (API_BASE && urlStr.startsWith(API_BASE));
    const token = getAuthToken();

    let nextInit = init;
    if (isApiCall && token) {
      const headers = new Headers(init.headers || (typeof input !== 'string' && input?.headers) || undefined);
      if (!headers.has('Authorization')) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      nextInit = { ...init, headers };
    }

    const res = await origFetch(input, nextInit);
    if (isApiCall && res.status === 401 && !urlStr.includes('/api/v1/auth/')) {
      clearAuthSession();
      window.dispatchEvent(new Event('auth:unauthorized'));
    }
    return res;
  };
}
