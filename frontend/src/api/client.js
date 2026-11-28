// Fetch API wrapper: adds the JWT, and on 401 silently refreshes the token once and retries.
const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

export const tokenStore = {
  get access() { return localStorage.getItem('dd_access'); },
  get refresh() { return localStorage.getItem('dd_refresh'); },
  set(access, refresh) {
    localStorage.setItem('dd_access', access);
    localStorage.setItem('dd_refresh', refresh);
  },
  clear() {
    localStorage.removeItem('dd_access');
    localStorage.removeItem('dd_refresh');
  },
};

export class ApiError extends Error {
  constructor(message, status, data = {}) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

let refreshing = null; // single-flight so parallel 401s trigger only one refresh

function refreshTokens() {
  if (!refreshing) {
    refreshing = (async () => {
      const res = await fetch(`${BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: tokenStore.refresh }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || 'Session expired');
      tokenStore.set(json.data.accessToken, json.data.refreshToken);
    })().finally(() => { refreshing = null; });
  }
  return refreshing;
}

export async function api(path, { method = 'GET', body, auth = true } = {}, retried = false) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth && tokenStore.access) headers.Authorization = `Bearer ${tokenStore.access}`;

  let res;
  try {
    res = await fetch(`${BASE}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError('Cannot reach the server. Please check your connection and try again.', 0);
  }
  const json = await res.json().catch(() => ({}));

  if (res.status === 401 && auth && !retried && tokenStore.refresh) {
    try {
      await refreshTokens();
      return api(path, { method, body, auth }, true);
    } catch {
      tokenStore.clear();
      window.dispatchEvent(new Event('auth:logout'));
      throw new ApiError('Session expired. Please log in again.', 401);
    }
  }

  if (!res.ok) throw new ApiError(json.message || 'Request failed', res.status, json);
  return json;
}
