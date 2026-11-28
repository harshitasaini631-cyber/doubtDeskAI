import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, tokenStore } from '../api/client.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const onForcedLogout = () => setUser(null);
    window.addEventListener('auth:logout', onForcedLogout);

    (async () => {
      if (tokenStore.access || tokenStore.refresh) {
        try {
          const res = await api('/auth/me');
          setUser(res.data.user);
        } catch {
          tokenStore.clear();
        }
      }
      setLoading(false);
    })();

    return () => window.removeEventListener('auth:logout', onForcedLogout);
  }, []);

  const handleAuth = (res) => {
    tokenStore.set(res.data.accessToken, res.data.refreshToken);
    setUser(res.data.user);
    return res.data.user;
  };

  const login = async (email, password) =>
    handleAuth(await api('/auth/login', { method: 'POST', body: { email, password }, auth: false }));

  const register = async (name, email, password) =>
    handleAuth(await api('/auth/register', { method: 'POST', body: { name, email, password }, auth: false }));

  const logout = async () => {
    try { await api('/auth/logout', { method: 'POST' }); } catch { /* ignore */ }
    tokenStore.clear();
    setUser(null);
  };

  // Bookmarks: user.bookmarks is an array of answer ids
  const isBookmarked = useCallback((answerId) => !!user?.bookmarks?.includes(answerId), [user]);

  const toggleBookmark = async (answerId) => {
    const marked = isBookmarked(answerId);
    await api(`/bookmarks/${answerId}`, { method: marked ? 'DELETE' : 'POST' });
    setUser((u) => ({
      ...u,
      bookmarks: marked ? u.bookmarks.filter((id) => id !== answerId) : [...(u.bookmarks || []), answerId],
    }));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isBookmarked, toggleBookmark }}>
      {children}
    </AuthContext.Provider>
  );
}
