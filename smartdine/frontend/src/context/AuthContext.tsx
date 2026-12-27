import React, { createContext, useContext, useState, useEffect } from 'react';
import { getTokenFromCookies, clearCookies } from '../api/cookies';
import { invalidateTokenCache } from '../api/axiosSetup';
import Cookies from 'js-cookie';

interface User {
  email: string;
  role: string;
  username: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (userData: User) => void;
  logout: (onLogout?: () => void) => void;
  updateUser: (username: string) => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const data = await getTokenFromCookies();
      if (data) {
        setUser({ email: data.email, role: data.role, username: data.username });
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const login = (userData: User) => {
    setUser(userData);
  };

  const updateUser = (username: string) => {
    if (user) {
      const newUser = { ...user, username };
      setUser(newUser);
      // Also update cookie
      Cookies.set("user_name", username, { expires: 1 });
    }
  };

  const logout = (onLogout?: () => void) => {
    clearCookies();
    invalidateTokenCache(); // clear stale Bearer token from axios cache
    setUser(null);
    if (onLogout) onLogout();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
