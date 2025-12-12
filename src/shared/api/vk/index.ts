/**
 * VK API Module
 * =============
 *
 * Exports all VK API functions and types.
 */

// Client
export {
  vkApi,
  vkApiPublic,
  vkExecute,
  setAccessToken,
  getAccessToken,
  setAudioToken,
  getAudioToken,
  setUserAgent,
  getUserAgent,
  clearTokens,
  VK_API_VERSION,
  VK_API_BASE,
  VK_OAUTH_URL,
  VK_APP_ID,
  VK_REDIRECT_URI,
  VK_ERROR_CODES,
  VK_SCOPES,
  VKX_DEFAULT_SCOPE,
  VKError,
} from "./client";

export type { VKApiError, VKApiResponse, VKApiOptions } from "./client";

// Types
export * from "./types";

// Auth
export * as authApi from "./auth";
export {
  getOAuthUrl,
  getDirectAuthUrl,
  parseOAuthRedirect,
  initializeAuth,
  restoreSession,
  logout,
  isAuthenticated,
  getUser,
  getUsers,
  searchUsers,
} from "./auth";

// Messages
export * as messagesApi from "./messages";
export {
  getConversations,
  getHistory,
  send,
  markAsRead,
  getLongPollServer,
  setActivity,
  createChat,
  deleteConversation,
  getUnreadCount,
} from "./messages";

// Audio
export * as audioApi from "./audio";
export {
  isAudioAvailable,
  AUDIO_GENRES,
} from "./audio";

// Newsfeed
export * as newsfeedApi from "./newsfeed";

// Wall
export * as wallApi from "./wall";

// Friends
export * as friendsApi from "./friends";

// Long Poll
export {
  VKLongPoll,
  getLongPoll,
  destroyLongPoll,
  MESSAGE_FLAGS,
  PLATFORMS,
  hasMessageFlag,
  parseMessageFlags,
  getPlatformName,
} from "./longpoll";

export type {
  LongPollEvent,
  LongPollEventType,
  LongPollEventHandler,
  LongPollOptions,
} from "./longpoll";
