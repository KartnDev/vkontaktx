/**
 * VK Auth Hook
 * ============
 *
 * React hook for VK authentication.
 * Handles OAuth flow, session persistence and user data.
 */

import { useState, useEffect, useCallback } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  getOAuthUrl,
  parseOAuthRedirect,
  initializeAuth,
  restoreSession,
  logout as logoutApi,
} from "../vk/auth";
import { getLongPoll, destroyLongPoll } from "../vk/longpoll";
import type { VKUser } from "../vk/types";

// Check if we're in mock mode
const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

interface AuthState {
  user: VKUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  setUser: (user: VKUser | null) => void;
  setAuthenticated: (value: boolean) => void;
  setLoading: (value: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: true,
      error: null,
      setUser: (user) => set({ user }),
      setAuthenticated: (value) => set({ isAuthenticated: value }),
      setLoading: (value) => set({ isLoading: value }),
      setError: (error) => set({ error }),
      reset: () =>
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        }),
    }),
    {
      name: "vkx-auth",
      partialize: (state) => ({ user: state.user }),
    }
  )
);

export interface UseVKAuthReturn {
  /** Current authenticated user */
  user: VKUser | null;
  /** Whether user is authenticated */
  isAuthenticated: boolean;
  /** Whether auth state is being loaded */
  isLoading: boolean;
  /** Auth error message */
  error: string | null;
  /** Get OAuth URL to open in browser */
  getAuthUrl: () => string;
  /** Process OAuth redirect URL with token */
  handleRedirect: (url: string) => Promise<boolean>;
  /** Login with token directly */
  loginWithToken: (token: string) => Promise<void>;
  /** Logout and clear session */
  logout: () => void;
  /** Retry authentication */
  retry: () => Promise<void>;
}

/**
 * Hook for VK authentication
 */
export function useVKAuth(): UseVKAuthReturn {
  const { user, isAuthenticated, isLoading, error, setUser, setAuthenticated, setLoading, setError, reset } =
    useAuthStore();

  const [initialized, setInitialized] = useState(false);

  // Initialize auth on mount
  useEffect(() => {
    if (initialized) return;

    const init = async () => {
      setLoading(true);
      setError(null);

      try {
        if (USE_MOCK) {
          // Mock mode: use fake user
          const { getMockUser } = await import("../mock/data");
          setUser(getMockUser());
          setAuthenticated(true);
        } else {
          // Real mode: try to restore session
          const restoredUser = await restoreSession();
          if (restoredUser) {
            setUser(restoredUser);
            setAuthenticated(true);
            // Start Long Poll for real-time updates
            getLongPoll().start();
          } else {
            reset();
          }
        }
      } catch (err) {
        console.error("Auth init error:", err);
        setError(err instanceof Error ? err.message : "Failed to restore session");
        reset();
      } finally {
        setLoading(false);
        setInitialized(true);
      }
    };

    init();
  }, [initialized, setLoading, setError, setUser, setAuthenticated, reset]);

  // Get OAuth URL
  const getAuthUrl = useCallback((): string => {
    return getOAuthUrl();
  }, []);

  // Handle OAuth redirect
  const handleRedirect = useCallback(
    async (url: string): Promise<boolean> => {
      setLoading(true);
      setError(null);

      try {
        const tokenData = parseOAuthRedirect(url);
        if (!tokenData) {
          setError("Invalid redirect URL");
          setLoading(false);
          return false;
        }

        const authUser = await initializeAuth(tokenData.access_token);
        setUser(authUser);
        setAuthenticated(true);

        // Start Long Poll
        getLongPoll().start();

        setLoading(false);
        return true;
      } catch (err) {
        console.error("OAuth redirect error:", err);
        setError(err instanceof Error ? err.message : "Authentication failed");
        setLoading(false);
        return false;
      }
    },
    [setLoading, setError, setUser, setAuthenticated]
  );

  // Login with token directly
  const loginWithToken = useCallback(
    async (token: string): Promise<void> => {
      setLoading(true);
      setError(null);

      try {
        const authUser = await initializeAuth(token);
        setUser(authUser);
        setAuthenticated(true);

        // Start Long Poll
        getLongPoll().start();
      } catch (err) {
        console.error("Login error:", err);
        setError(err instanceof Error ? err.message : "Login failed");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [setLoading, setError, setUser, setAuthenticated]
  );

  // Logout
  const logout = useCallback(() => {
    // Stop Long Poll
    destroyLongPoll();
    // Clear API tokens
    logoutApi();
    // Reset store
    reset();
  }, [reset]);

  // Retry authentication
  const retry = useCallback(async () => {
    setInitialized(false);
  }, []);

  return {
    user,
    isAuthenticated: USE_MOCK ? true : isAuthenticated,
    isLoading,
    error,
    getAuthUrl,
    handleRedirect,
    loginWithToken,
    logout,
    retry,
  };
}
