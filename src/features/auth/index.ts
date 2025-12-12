/**
 * AUTH FEATURE MODULE
 * ===================
 *
 * This module handles VK authentication:
 * - OAuth 2.0 flow with VK
 * - Token management (access_token)
 * - Token persistence (localStorage with Zustand persist)
 * - Login/logout flows
 * - User session management
 * - Auto-login on app start
 *
 * Structure:
 * - components/  - UI components (LoginPage, LoginButton, UserMenu, AuthGuard)
 * - hooks/       - Custom hooks (useAuth, useUser)
 * - api/         - VK Auth API calls
 * - store/       - Auth state (Zustand with persist)
 * - types/       - TypeScript types
 *
 * VK OAuth docs: https://dev.vk.com/api/oauth
 */

// Context and Provider
export { AuthProvider, useAuth } from './AuthContext';

// Components
export { LoginPage } from './components/LoginPage';
export { LoginButton } from './components/LoginButton';
export { UserMenu } from './components/UserMenu';
export { AuthGuard } from './components/AuthGuard';

// Hooks (direct Zustand access, no context required)
export { useAuth as useAuthStore } from './hooks/useAuth';
export {
  useUser,
  useUserWithState,
  useUserDisplayName,
  useUserInitials,
} from './hooks/useUser';

// Store (for advanced usage)
export { useAuthStore as useAuthZustand } from './store/authStore';

// API
export {
  buildOAuthUrl,
  parseOAuthResponse,
  fetchCurrentUser,
  fetchUserById,
  validateToken,
  openOAuthInBrowser,
} from './api/authApi';

// Types
export type {
  User,
  VKUser,
  AuthState,
  AuthActions,
  AuthStore,
  VKOAuthConfig,
  VKOAuthResponse,
} from './types';
