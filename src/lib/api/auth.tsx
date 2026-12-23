'use client';

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { SessionUser, User } from '../../types/auth';
import { safeLocalStorage } from '../storage';
import api from './api';

interface AuthContextType {
  user: User | null;
  userId: string | null;
  doctorId: string | null;
  patientId: string | null;
  setUser: (user: User | SessionUser | null) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Derived state for easy access to IDs
  const userId = user?.userId || null;
  const doctorId = user?.doctorId || null;
  const patientId = user?.patientId || null;

  // Check for existing tokens and user data on mount
  useEffect(() => {
    const accessToken = safeLocalStorage.getItem('accessToken');
    const refreshToken = safeLocalStorage.getItem('refreshToken');
    const storedUser = safeLocalStorage.getItem('user');

    if (accessToken && refreshToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        // Basic validation: must have userId at minimum
        if (parsedUser && parsedUser.userId) {
          // Ensure profile exists to avoid crashes
          if (!parsedUser.profile) {
            parsedUser.profile = { firstName: '', lastName: '' };
          }
          setUserState(parsedUser);
          setIsAuthenticated(true);
        } else {
          logout();
        }
      } catch (error) {
        console.error('Error parsing stored user data:', error);
        // Clear corrupted data
        logout();
      }
    }
  }, []);

  const setUser = (next: User | SessionUser | null) => {
    // Ensure profile exists: the server may leave it out (contract: LoginUser.profile is optional).
    const user: User | null = next ? { ...next, profile: next.profile ?? { firstName: '', lastName: '' } } : null;
    setUserState(user);
    if (user) {
      // Store user data for persistence
      safeLocalStorage.setItem('user', JSON.stringify(user));
    } else {
      safeLocalStorage.removeItem('user');
    }
  };

  const setTokens = (accessToken: string, refreshToken: string) => {
    safeLocalStorage.setItem('accessToken', accessToken);
    safeLocalStorage.setItem('refreshToken', refreshToken);
    setIsAuthenticated(true);
  };

  const logout = () => {
    // End the session on the server too, so the token stops working everywhere it may have been copied.
    // Fire-and-forget: signing out locally must not wait on, or fail because of, the network.
    const accessToken = safeLocalStorage.getItem('accessToken');
    if (accessToken) {
      api.post('/auth/logout', undefined, { headers: { Authorization: `Bearer ${accessToken}` } }).catch(() => undefined);
    }
    setUserState(null);
    setIsAuthenticated(false);
    safeLocalStorage.removeItem('accessToken');
    safeLocalStorage.removeItem('refreshToken');
    safeLocalStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{
      user,
      userId,
      doctorId,
      patientId,
      setUser,
      setTokens,
      logout,
      isAuthenticated
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}