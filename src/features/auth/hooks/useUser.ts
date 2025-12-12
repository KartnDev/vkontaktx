/**
 * useUser Hook
 * =============
 * Provides access to current user data.
 * Convenience hook that extracts user from auth store.
 */

import { useAuthStore } from '../store/authStore';
import type { User } from '../types';

export function useUser(): User | null {
  return useAuthStore((state) => state.user);
}

/**
 * Get user with loading state
 */
export function useUserWithState() {
  const user = useAuthStore((state) => state.user);
  const isLoading = useAuthStore((state) => state.isLoading);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return {
    user,
    isLoading,
    isAuthenticated,
  };
}

/**
 * Get user display name
 */
export function useUserDisplayName(): string {
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return '';
  }

  return `${user.firstName} ${user.lastName}`.trim();
}

/**
 * Get user initials for avatar fallback
 */
export function useUserInitials(): string {
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return '';
  }

  const first = user.firstName?.[0] || '';
  const last = user.lastName?.[0] || '';

  return `${first}${last}`.toUpperCase();
}
