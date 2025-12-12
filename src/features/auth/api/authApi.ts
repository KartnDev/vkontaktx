/**
 * Auth API - VK OAuth integration
 * ================================
 * Handles VK OAuth flow and user data fetching.
 */

import { vk } from '@/shared/api/vk/client';
import type { User, VKUser, VKOAuthConfig, VKOAuthResponse } from '../types';

// VK OAuth configuration
// Create your app at https://dev.vk.com/
// Type: Standalone application
const VK_OAUTH_CONFIG: VKOAuthConfig = {
  clientId: '52892671', // Replace with your VK App ID
  redirectUri: 'https://oauth.vk.com/blank.html',
  scope: [
    'messages',
    'friends',
    'photos',
    'audio',
    'video',
    'wall',
    'offline', // For long-lived token
  ],
  display: 'page',
  apiVersion: '5.199',
};

/**
 * Build VK OAuth URL for authorization
 */
export function buildOAuthUrl(): string {
  const params = new URLSearchParams({
    client_id: VK_OAUTH_CONFIG.clientId,
    display: VK_OAUTH_CONFIG.display,
    redirect_uri: VK_OAUTH_CONFIG.redirectUri,
    scope: VK_OAUTH_CONFIG.scope.join(','),
    response_type: 'token',
    v: VK_OAUTH_CONFIG.apiVersion,
  });

  return `https://oauth.vk.com/authorize?${params.toString()}`;
}

/**
 * Parse OAuth response from redirect URL hash
 * URL format: https://oauth.vk.com/blank.html#access_token=...&expires_in=...&user_id=...
 */
export function parseOAuthResponse(hash: string): VKOAuthResponse | null {
  if (!hash || !hash.startsWith('#')) {
    return null;
  }

  const params = new URLSearchParams(hash.slice(1));
  const accessToken = params.get('access_token');
  const expiresIn = params.get('expires_in');
  const userId = params.get('user_id');

  if (!accessToken || !userId) {
    return null;
  }

  return {
    access_token: accessToken,
    expires_in: expiresIn ? parseInt(expiresIn, 10) : 0,
    user_id: parseInt(userId, 10),
  };
}

/**
 * Transform VK user response to internal User type
 */
function transformUser(vkUser: VKUser): User {
  return {
    id: vkUser.id,
    firstName: vkUser.first_name,
    lastName: vkUser.last_name,
    photo: vkUser.photo_200 || vkUser.photo_100 || vkUser.photo_50 || '',
  };
}

/**
 * Fetch current user info from VK API
 */
export async function fetchCurrentUser(): Promise<User> {
  const users = await vk.users.get();

  if (!users || users.length === 0) {
    throw new Error('Failed to fetch user info');
  }

  return transformUser(users[0]);
}

/**
 * Fetch specific user by ID
 */
export async function fetchUserById(userId: number): Promise<User> {
  const users = await vk.users.get([userId]);

  if (!users || users.length === 0) {
    throw new Error('User not found');
  }

  return transformUser(users[0]);
}

/**
 * Validate access token by making a test API call
 */
export async function validateToken(): Promise<boolean> {
  try {
    await vk.users.get();
    return true;
  } catch {
    return false;
  }
}

/**
 * Open VK OAuth page in system browser (for Tauri)
 */
export async function openOAuthInBrowser(): Promise<void> {
  const url = buildOAuthUrl();

  // Try to use Tauri opener plugin
  try {
    const { openUrl } = await import('@tauri-apps/plugin-opener');
    await openUrl(url);
  } catch {
    // Fallback to window.open for web
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}
