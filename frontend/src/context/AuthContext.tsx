import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  clearTokens,
  getPortalMe,
  loginUser,
  PortalUser,
  setSessionExpiredHandler,
} from '../services/api';

interface AuthContextType {
  user: PortalUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  /** True when the user was logged out because the session could not be renewed */
  sessionExpired: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  hasPermission: (group: string) => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<PortalUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);

  // When the API cannot renew the token, log out so PortalRoute redirects to login
  useEffect(() => {
    setSessionExpiredHandler(() => {
      setSessionExpired(true);
      setUser(null);
    });
    return () => setSessionExpiredHandler(null);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      // An expired access token is renewed transparently by the API interceptor
      getPortalMe()
        .then(setUser)
        .catch(clearTokens)
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { access, refresh } = await loginUser(email, password);
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    const me = await getPortalMe();
    setSessionExpired(false);
    setUser(me);
  }, []);

  const logout = useCallback(() => {
    clearTokens();
    setSessionExpired(false);
    setUser(null);
  }, []);

  const hasPermission = useCallback(
    (group: string) => user?.groups.includes(group) ?? false,
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        sessionExpired,
        login,
        logout,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
