/**
 * VK API Module
 * =============
 *
 * Main entry point for VK API client and React hooks.
 *
 * Usage:
 *
 * // API client
 * import { vkApi, messagesApi, audioApi } from '@/shared/api';
 *
 * // React hooks
 * import { useVKAuth, useConversations, useMessages } from '@/shared/api/hooks';
 *
 * // Types
 * import type { VKUser, VKMessage } from '@/shared/api';
 */

// Re-export VK API
export * from "./vk";

// Re-export hooks (for convenience)
export * from "./hooks";
