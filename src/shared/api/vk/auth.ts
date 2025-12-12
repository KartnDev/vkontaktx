/**
 * VK Auth API
 * ===========
 *
 * OAuth 2.0 authorization for VK API.
 * Uses Kate Mobile app ID for full access including audio API.
 */

import {
  vkApi,
  setAccessToken,
  setAudioToken,
  getAccessToken,
  clearTokens,
  VK_OAUTH_URL,
  VK_APP_ID,
  VK_REDIRECT_URI,
  VKX_DEFAULT_SCOPE,
} from "./client";
import type { VKUser } from "./types";

/** User fields to request from users.get */
const USER_FIELDS = "photo_50,photo_100,photo_200,online,last_seen,status,verified,sex,domain";

export interface VKAuthToken {
  access_token: string;
  expires_in: number;
  user_id: number;
}

export interface VKAuthState {
  isAuthenticated: boolean;
  user: VKUser | null;
  token: string | null;
}

/**
 * Generate OAuth URL for VK authorization
 * Opens in browser/webview to get access token
 */
export function getOAuthUrl(scope: number = VKX_DEFAULT_SCOPE): string {
  const params = new URLSearchParams({
    client_id: VK_APP_ID,
    redirect_uri: VK_REDIRECT_URI,
    display: "page",
    scope: String(scope),
    response_type: "token",
    v: "5.199",
    revoke: "1", // Force reauthorization
  });

  return `${VK_OAUTH_URL}?${params.toString()}`;
}

/**
 * Generate Direct Auth URL (for standalone apps)
 * More reliable but requires login/password input
 */
export function getDirectAuthUrl(): string {
  const params = new URLSearchParams({
    client_id: VK_APP_ID,
    redirect_uri: VK_REDIRECT_URI,
    display: "mobile",
    scope: String(VKX_DEFAULT_SCOPE),
    response_type: "token",
    v: "5.199",
  });

  return `${VK_OAUTH_URL}?${params.toString()}`;
}

/**
 * Parse OAuth redirect URL to extract token
 * @param url - Full redirect URL with hash containing token
 * @returns Parsed token data or null if invalid
 */
export function parseOAuthRedirect(url: string): VKAuthToken | null {
  try {
    // VK returns token in hash fragment: ...blank.html#access_token=...&expires_in=...&user_id=...
    const hashIndex = url.indexOf("#");
    if (hashIndex === -1) return null;

    const hash = url.substring(hashIndex + 1);
    const params = new URLSearchParams(hash);

    const accessToken = params.get("access_token");
    const expiresIn = params.get("expires_in");
    const userId = params.get("user_id");

    // Check for error in URL
    const error = params.get("error");
    if (error) {
      console.error("OAuth error:", error, params.get("error_description"));
      return null;
    }

    if (!accessToken || !userId) return null;

    return {
      access_token: accessToken,
      expires_in: expiresIn ? parseInt(expiresIn, 10) : 0,
      user_id: parseInt(userId, 10),
    };
  } catch {
    return null;
  }
}

/**
 * Initialize auth with token and fetch user data
 */
export async function initializeAuth(token: string): Promise<VKUser> {
  setAccessToken(token);
  // Use same token for audio (Kate Mobile token works for both)
  setAudioToken(token);

  try {
    const users = await vkApi<VKUser[]>("users.get", {
      fields: USER_FIELDS,
    });

    if (!users || users.length === 0) {
      throw new Error("Failed to fetch user data");
    }

    return users[0];
  } catch (error) {
    // Clear tokens on auth failure
    clearTokens();
    throw error;
  }
}

/**
 * Restore session from saved token
 * @returns User data if token is valid, null otherwise
 */
export async function restoreSession(): Promise<VKUser | null> {
  const token = getAccessToken();
  if (!token) return null;

  try {
    const users = await vkApi<VKUser[]>("users.get", {
      fields: USER_FIELDS,
    });

    if (!users || users.length === 0) {
      clearTokens();
      return null;
    }

    // Ensure audio token is set
    setAudioToken(token);

    return users[0];
  } catch {
    clearTokens();
    return null;
  }
}

/**
 * Logout - clear all tokens
 */
export function logout(): void {
  clearTokens();
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  return !!getAccessToken();
}

/**
 * Get current user by ID
 */
export async function getUser(userId: number): Promise<VKUser> {
  const users = await vkApi<VKUser[]>("users.get", {
    user_ids: userId,
    fields: USER_FIELDS,
  });

  if (!users || users.length === 0) {
    throw new Error(`User ${userId} not found`);
  }

  return users[0];
}

/**
 * Get multiple users by IDs
 */
export async function getUsers(userIds: number[]): Promise<VKUser[]> {
  if (userIds.length === 0) return [];

  // VK API limit: max 1000 users per request
  const chunks: number[][] = [];
  for (let i = 0; i < userIds.length; i += 1000) {
    chunks.push(userIds.slice(i, i + 1000));
  }

  const results: VKUser[] = [];
  for (const chunk of chunks) {
    const users = await vkApi<VKUser[]>("users.get", {
      user_ids: chunk.join(","),
      fields: USER_FIELDS,
    });
    results.push(...users);
  }

  return results;
}

/**
 * Search users by query
 */
export async function searchUsers(
  query: string,
  options: {
    count?: number;
    offset?: number;
    sort?: 0 | 1; // 0 - by popularity, 1 - by registration date
    city?: number;
    country?: number;
    sex?: 0 | 1 | 2;
    ageFrom?: number;
    ageTo?: number;
    online?: boolean;
    hasPhoto?: boolean;
  } = {}
): Promise<{ count: number; items: VKUser[] }> {
  const { count = 20, offset = 0, sort = 0, city, country, sex, ageFrom, ageTo, online, hasPhoto } = options;

  return vkApi("users.search", {
    q: query,
    count,
    offset,
    sort,
    city,
    country,
    sex,
    age_from: ageFrom,
    age_to: ageTo,
    online: online ? 1 : undefined,
    has_photo: hasPhoto ? 1 : undefined,
    fields: USER_FIELDS,
  });
}
