/**
 * VK API Client
 * =============
 *
 * Base client for VK API requests with:
 * - Automatic access_token injection
 * - Rate limiting (VK allows ~3 requests/second)
 * - Retry logic with exponential backoff
 * - Error handling with typed VK errors
 *
 * VK API Version: 5.199 (latest stable)
 * Base URL: https://api.vk.com/method/
 */

export const VK_API_VERSION = "5.199";
// Use proxy in development to bypass CORS
export const VK_API_BASE = import.meta.env.DEV
  ? "/vkapi/method/"
  : "https://api.vk.com/method/";

// VK OAuth constants
export const VK_OAUTH_URL = "https://oauth.vk.com/authorize";
export const VK_APP_ID = "2685278"; // Kate Mobile app ID for full access
export const VK_REDIRECT_URI = "https://oauth.vk.com/blank.html";

// VK Error codes
export const VK_ERROR_CODES = {
  UNKNOWN: 1,
  APP_DISABLED: 2,
  UNKNOWN_METHOD: 3,
  INVALID_SIGNATURE: 4,
  AUTH_FAILED: 5,
  TOO_MANY_REQUESTS: 6,
  PERMISSION_DENIED: 7,
  INVALID_REQUEST: 8,
  TOO_MANY_SIMILAR_ACTIONS: 9,
  INTERNAL_SERVER_ERROR: 10,
  CAPTCHA_NEEDED: 14,
  ACCESS_DENIED: 15,
  INVALID_USER_ID: 113,
  INVALID_TOKEN: 27,
  RATE_LIMIT_REACHED: 29,
} as const;

// VK Permission scopes
export const VK_SCOPES = {
  NOTIFY: 1,
  FRIENDS: 2,
  PHOTOS: 4,
  AUDIO: 8,
  VIDEO: 16,
  STORIES: 64,
  PAGES: 128,
  STATUS: 1024,
  NOTES: 2048,
  MESSAGES: 4096,
  WALL: 8192,
  ADS: 32768,
  OFFLINE: 65536,
  DOCS: 131072,
  GROUPS: 262144,
  NOTIFICATIONS: 524288,
  STATS: 1048576,
  EMAIL: 4194304,
  MARKET: 134217728,
} as const;

// Default scopes for VKX client
export const VKX_DEFAULT_SCOPE =
  VK_SCOPES.FRIENDS +
  VK_SCOPES.PHOTOS +
  VK_SCOPES.AUDIO +
  VK_SCOPES.VIDEO +
  VK_SCOPES.MESSAGES +
  VK_SCOPES.WALL +
  VK_SCOPES.OFFLINE +
  VK_SCOPES.DOCS +
  VK_SCOPES.GROUPS +
  VK_SCOPES.NOTIFICATIONS;

export interface VKApiError {
  error_code: number;
  error_msg: string;
  captcha_sid?: string;
  captcha_img?: string;
  request_params?: Array<{ key: string; value: string }>;
}

export interface VKApiResponse<T> {
  response?: T;
  error?: VKApiError;
}

export class VKError extends Error {
  code: number;
  captchaSid?: string;
  captchaImg?: string;

  constructor(error: VKApiError) {
    super(`VK API Error ${error.error_code}: ${error.error_msg}`);
    this.name = "VKError";
    this.code = error.error_code;
    this.captchaSid = error.captcha_sid;
    this.captchaImg = error.captcha_img;
  }

  get isAuthError(): boolean {
    return this.code === VK_ERROR_CODES.AUTH_FAILED || this.code === VK_ERROR_CODES.INVALID_TOKEN;
  }

  get isRateLimitError(): boolean {
    return (
      this.code === VK_ERROR_CODES.TOO_MANY_REQUESTS ||
      this.code === VK_ERROR_CODES.RATE_LIMIT_REACHED
    );
  }

  get isCaptchaError(): boolean {
    return this.code === VK_ERROR_CODES.CAPTCHA_NEEDED;
  }

  get isPermissionError(): boolean {
    return (
      this.code === VK_ERROR_CODES.PERMISSION_DENIED || this.code === VK_ERROR_CODES.ACCESS_DENIED
    );
  }
}

// Rate limiter implementation
class RateLimiter {
  private queue: Array<() => void> = [];
  private lastRequestTime = 0;
  private minInterval: number;
  private processing = false;

  constructor(requestsPerSecond: number = 3) {
    this.minInterval = 1000 / requestsPerSecond;
  }

  async acquire(): Promise<void> {
    return new Promise((resolve) => {
      this.queue.push(resolve);
      this.processQueue();
    });
  }

  private async processQueue(): Promise<void> {
    if (this.processing || this.queue.length === 0) return;
    this.processing = true;

    while (this.queue.length > 0) {
      const now = Date.now();
      const elapsed = now - this.lastRequestTime;
      const waitTime = Math.max(0, this.minInterval - elapsed);

      if (waitTime > 0) {
        await new Promise((r) => setTimeout(r, waitTime));
      }

      const resolve = this.queue.shift();
      this.lastRequestTime = Date.now();
      resolve?.();
    }

    this.processing = false;
  }
}

// Global rate limiter instance
const rateLimiter = new RateLimiter(3);

// Token storage
let accessToken: string | null = null;
let audioToken: string | null = null; // Separate token for audio API (Kate Mobile)
let userAgent: string = "KateMobileAndroid/56 lite-460 (Android 4.4.2; SDK 19; x86; unknown Android SDK built for x86; en)";

export function setAccessToken(token: string | null): void {
  accessToken = token;
  // Persist to localStorage for session recovery
  if (token) {
    localStorage.setItem("vkx_access_token", token);
  } else {
    localStorage.removeItem("vkx_access_token");
  }
}

export function getAccessToken(): string | null {
  if (!accessToken) {
    accessToken = localStorage.getItem("vkx_access_token");
  }
  return accessToken;
}

export function setAudioToken(token: string | null): void {
  audioToken = token;
  if (token) {
    localStorage.setItem("vkx_audio_token", token);
  } else {
    localStorage.removeItem("vkx_audio_token");
  }
}

export function getAudioToken(): string | null {
  if (!audioToken) {
    audioToken = localStorage.getItem("vkx_audio_token");
  }
  return audioToken;
}

export function setUserAgent(ua: string): void {
  userAgent = ua;
}

export function getUserAgent(): string {
  return userAgent;
}

export function clearTokens(): void {
  accessToken = null;
  audioToken = null;
  localStorage.removeItem("vkx_access_token");
  localStorage.removeItem("vkx_audio_token");
}

export interface VKApiOptions {
  useAudioToken?: boolean;
  skipRateLimit?: boolean;
  retries?: number;
  captchaKey?: string;
  captchaSid?: string;
}

/**
 * Make a VK API request with rate limiting, retry and error handling
 */
export async function vkApi<T>(
  method: string,
  params: Record<string, string | number | boolean | undefined> = {},
  options: VKApiOptions = {}
): Promise<T> {
  const { useAudioToken = false, skipRateLimit = false, retries = 3, captchaKey, captchaSid } = options;

  const token = useAudioToken ? getAudioToken() : getAccessToken();

  if (!token) {
    throw new Error("Not authenticated. Please login first.");
  }

  // Apply rate limiting
  if (!skipRateLimit) {
    await rateLimiter.acquire();
  }

  // Build request URL
  // In dev mode, VK_API_BASE is a relative path, so we need to construct URL differently
  const url = VK_API_BASE.startsWith("/")
    ? `${VK_API_BASE}${method}`
    : new URL(method, VK_API_BASE).toString();
  const cleanParams: Record<string, string> = {};

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      cleanParams[key] = String(value);
    }
  }

  const searchParams = new URLSearchParams({
    ...cleanParams,
    access_token: token,
    v: VK_API_VERSION,
  });

  // Add captcha if provided
  if (captchaKey && captchaSid) {
    searchParams.set("captcha_sid", captchaSid);
    searchParams.set("captcha_key", captchaKey);
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/x-www-form-urlencoded",
  };

  // Audio API requires specific User-Agent
  if (useAudioToken) {
    headers["User-Agent"] = userAgent;
  }

  let lastError: Error | null = null;

  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers,
        body: searchParams,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data: VKApiResponse<T> = await response.json();

      if (data.error) {
        const vkError = new VKError(data.error);

        // Retry on rate limit errors
        if (vkError.isRateLimitError && attempt < retries - 1) {
          const backoffMs = Math.pow(2, attempt) * 1000;
          await new Promise((r) => setTimeout(r, backoffMs));
          continue;
        }

        throw vkError;
      }

      return data.response as T;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      // Don't retry auth errors or captcha errors
      if (error instanceof VKError) {
        if (error.isAuthError || error.isCaptchaError || error.isPermissionError) {
          throw error;
        }
      }

      // Exponential backoff for other errors
      if (attempt < retries - 1) {
        const backoffMs = Math.pow(2, attempt) * 500;
        await new Promise((r) => setTimeout(r, backoffMs));
      }
    }
  }

  throw lastError || new Error("Unknown error");
}

/**
 * Make a VK API request without authentication (for public methods)
 */
export async function vkApiPublic<T>(
  method: string,
  params: Record<string, string | number | boolean | undefined> = {}
): Promise<T> {
  await rateLimiter.acquire();

  const url = VK_API_BASE.startsWith("/")
    ? `${VK_API_BASE}${method}`
    : new URL(method, VK_API_BASE).toString();
  const cleanParams: Record<string, string> = {};

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      cleanParams[key] = String(value);
    }
  }

  const searchParams = new URLSearchParams({
    ...cleanParams,
    v: VK_API_VERSION,
  });

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: searchParams,
  });

  const data: VKApiResponse<T> = await response.json();

  if (data.error) {
    throw new VKError(data.error);
  }

  return data.response as T;
}

/**
 * Execute multiple VK API methods in a single request
 * Useful for reducing API calls count
 */
export async function vkExecute<T>(code: string): Promise<T> {
  return vkApi<T>("execute", { code });
}

/**
 * Common VK API method signatures
 * Convenience wrapper for frequently used methods
 */
export const vk = {
  users: {
    get: (userIds?: number[]) =>
      vkApi<Array<{ id: number; first_name: string; last_name: string; photo_50?: string; photo_100?: string; photo_200?: string }>>(
        "users.get",
        {
          user_ids: userIds?.join(",") || "",
          fields: "photo_50,photo_100,photo_200",
        }
      ),
  },
};
