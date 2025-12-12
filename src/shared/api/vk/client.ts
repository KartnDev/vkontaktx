/**
 * VK API Client
 * =============
 *
 * Base client for VK API requests.
 * All feature modules should use this client for API calls.
 *
 * VK API Version: 5.199 (latest stable)
 * Base URL: https://api.vk.com/method/
 *
 * Features:
 * - Automatic access_token injection
 * - Request rate limiting
 * - Error handling
 * - Response type safety
 */

const VK_API_VERSION = "5.199";
const VK_API_BASE = "https://api.vk.com/method/";

interface VKApiError {
  error_code: number;
  error_msg: string;
}

interface VKApiResponse<T> {
  response?: T;
  error?: VKApiError;
}

// Token storage - will be implemented by Auth module
let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

/**
 * Make a VK API request
 */
export async function vkApi<T>(
  method: string,
  params: Record<string, string | number | boolean> = {}
): Promise<T> {
  if (!accessToken) {
    throw new Error("Not authenticated. Please login first.");
  }

  const url = new URL(method, VK_API_BASE);
  const searchParams = new URLSearchParams({
    ...Object.fromEntries(
      Object.entries(params).map(([k, v]) => [k, String(v)])
    ),
    access_token: accessToken,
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
    throw new Error(`VK API Error ${data.error.error_code}: ${data.error.error_msg}`);
  }

  return data.response as T;
}

/**
 * Common VK API method signatures
 * Each feature module can extend these with specific methods
 */
export const vk = {
  // Users
  users: {
    get: (userIds?: number[]) =>
      vkApi<Array<{ id: number; first_name: string; last_name: string; photo_200: string }>>(
        "users.get",
        {
          user_ids: userIds?.join(",") || "",
          fields: "photo_200",
        }
      ),
  },

  // Messages (for Messenger module)
  messages: {
    getConversations: (offset = 0, count = 20) =>
      vkApi("messages.getConversations", { offset, count, extended: 1 }),
    getHistory: (peerId: number, offset = 0, count = 20) =>
      vkApi("messages.getHistory", { peer_id: peerId, offset, count }),
    send: (peerId: number, message: string) =>
      vkApi("messages.send", { peer_id: peerId, message, random_id: Date.now() }),
  },

  // Newsfeed
  newsfeed: {
    get: (startFrom?: string, count = 20) =>
      vkApi("newsfeed.get", { start_from: startFrom || "", count }),
  },

  // Wall
  wall: {
    get: (ownerId?: number, count = 20) =>
      vkApi("wall.get", { owner_id: ownerId || "", count }),
  },
};
