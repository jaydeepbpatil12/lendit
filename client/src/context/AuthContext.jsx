import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

/**
 * AuthProvider wraps the app and exposes:
 *  - user, token        → current session state
 *  - login(data)        → persist token & user, update state
 *  - logout()           → clear session
 *  - isAuthenticated    → convenience boolean
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('lendit_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('lendit_token') || null);
  const [loading, setLoading] = useState(false);

  const login = (userData) => {
    const { token: newToken, ...userInfo } = userData;
    localStorage.setItem('lendit_token', newToken);
    localStorage.setItem('lendit_user', JSON.stringify(userInfo));
    setToken(newToken);
    setUser(userInfo);
  };

  const logout = () => {
    localStorage.removeItem('lendit_token');
    localStorage.removeItem('lendit_user');
    setToken(null);
    setUser(null);
  };

  // Re-validate token with backend on app load
  useEffect(() => {
    if (token) {
      setLoading(true);
      api.get('/auth/me')
        .then((res) => setUser(res.data))
        .catch(() => logout())
        .finally(() => setLoading(false));
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AuthContext.Provider value={{
      user,
      token,
      login,
      logout,
      loading,
      isAuthenticated: !!token,
      isAdmin: !!(user?.isAdmin),
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};

export default AuthContext;
