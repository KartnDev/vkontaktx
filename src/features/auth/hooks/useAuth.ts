/**
 * useAuth Hook
 * =============
 * Provides access to authentication state and actions.
 * Uses Zustand store under the hood.
 */

import { useCallback } from 'react';
import { useAuthStore } from '../store/authStore';
import { openOAuthInBrowser } from '../api/authApi';

export function useAuth() {
  const {
    accessToken,
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    initialize,
    setError,
  } = useAuthStore();

  /**
   * Start VK OAuth flow by opening browser
   */
  const startOAuthFlow = useCallback(async () => {
    try {
      await openOAuthInBrowser();
    } catch (err) {
      setError('Failed to open VK authorization page');
      console.error('OAuth flow error:', err);
    }
  }, [setError]);

  /**
   * Login with manually entered token
   */
  const loginWithToken = useCallback(
    async (token: string) => {
      if (!token.trim()) {
        setError('Token is required');
        return;
      }
      await login(token.trim());
    },
    [login, setError]
  );

  /**
   * Clear any errors
   */
  const clearError = useCallback(() => {
    setError(null);
  }, [setError]);

  return {
    // State
    accessToken,
    user,
    isAuthenticated,
    isLoading,
    error,

    // Actions
    login: loginWithToken,
    logout,
    initialize,
    startOAuthFlow,
    clearError,
  };
}
