/**
 * AuthContext - Authentication context and provider
 * ==================================================
 *
 * Note: Main auth state is managed by Zustand store (authStore.ts).
 * This file provides React Context for components that prefer context pattern.
 *
 * For most cases, use the useAuth hook directly from hooks/useAuth.ts
 */

import { createContext, useContext, type ReactNode } from 'react';
import { useAuth as useAuthHook } from './hooks/useAuth';
import type { User } from './types';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (token: string) => Promise<void>;
  logout: () => void;
  startOAuthFlow: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * AuthProvider - Provides auth context to the app
 * Wraps Zustand store in React Context for components that prefer context pattern
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const auth = useAuthHook();

  return (
    <AuthContext.Provider value={auth}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * useAuth from context (for components that prefer context pattern)
 * Most components should use useAuth from hooks/useAuth.ts directly
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
