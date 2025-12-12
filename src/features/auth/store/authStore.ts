/**
 * Auth Store - Zustand store with persistence
 * ============================================
 * Manages authentication state including token, user info, and loading states.
 * Uses localStorage for persistence (can be migrated to Tauri secure storage).
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AuthStore, User } from '../types';
import { setAccessToken as setVkClientToken } from '@/shared/api/vk/client';
import { fetchCurrentUser } from '../api/authApi';

const STORAGE_KEY = 'vkx-auth';

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // State
      accessToken: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // Actions
      setAccessToken: (token) => {
        set({ accessToken: token, isAuthenticated: !!token });
        // Sync with VK API client
        setVkClientToken(token);
      },

      setUser: (user) => {
        set({ user });
      },

      setLoading: (loading) => {
        set({ isLoading: loading });
      },

      setError: (error) => {
        set({ error });
      },

      login: async (token: string) => {
        const { setAccessToken, setUser, setLoading, setError } = get();

        setLoading(true);
        setError(null);

        try {
          // Set token first
          setAccessToken(token);

          // Fetch user info
          const user = await fetchCurrentUser();
          setUser(user);

          set({ isAuthenticated: true });
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Login failed';
          setError(message);
          // Clear token on error
          setAccessToken(null);
          setUser(null);
          throw error;
        } finally {
          setLoading(false);
        }
      },

      logout: () => {
        set({
          accessToken: null,
          user: null,
          isAuthenticated: false,
          error: null,
        });
        // Clear VK API client token
        setVkClientToken(null);
      },

      initialize: async () => {
        const { accessToken, setLoading, setUser, setError, logout } = get();

        if (!accessToken) {
          return;
        }

        setLoading(true);

        try {
          // Sync token with VK API client
          setVkClientToken(accessToken);

          // Fetch fresh user info
          const user = await fetchCurrentUser();
          setUser(user);
          set({ isAuthenticated: true });
        } catch (error) {
          // Token might be expired or invalid
          console.error('Failed to initialize auth:', error);
          setError('Session expired. Please login again.');
          logout();
        } finally {
          setLoading(false);
        }
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      // Only persist these fields
      partialize: (state) => ({
        accessToken: state.accessToken,
        user: state.user,
      }),
      // Rehydrate on load
      onRehydrateStorage: () => (state) => {
        if (state?.accessToken) {
          // Sync token with VK API client after rehydration
          setVkClientToken(state.accessToken);
        }
      },
    }
  )
);
