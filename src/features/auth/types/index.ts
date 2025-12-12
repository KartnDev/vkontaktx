/**
 * Auth Types
 * ===========
 * TypeScript types for VK authentication
 */

// VK User data from API response
export interface VKUser {
  id: number;
  first_name: string;
  last_name: string;
  photo_200?: string;
  photo_100?: string;
  photo_50?: string;
}

// Transformed user for internal use
export interface User {
  id: number;
  firstName: string;
  lastName: string;
  photo: string;
}

// Auth state for Zustand store
export interface AuthState {
  accessToken: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// Auth actions for Zustand store
export interface AuthActions {
  setAccessToken: (token: string | null) => void;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  login: (token: string) => Promise<void>;
  logout: () => void;
  initialize: () => Promise<void>;
}

// Combined store type
export type AuthStore = AuthState & AuthActions;

// VK OAuth configuration
export interface VKOAuthConfig {
  clientId: string;
  redirectUri: string;
  scope: string[];
  display: 'page' | 'popup' | 'mobile';
  apiVersion: string;
}

// VK OAuth response from URL hash
export interface VKOAuthResponse {
  access_token: string;
  expires_in: number;
  user_id: number;
}
