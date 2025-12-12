/**
 * VK API React Hooks
 * ==================
 *
 * Ready-to-use React hooks for VK API.
 *
 * Usage:
 * import { useVKAuth, useConversations, useMessages } from '@/shared/api/hooks';
 */

export { useVKAuth, useAuthStore } from "./useVKAuth";
export type { UseVKAuthReturn } from "./useVKAuth";

export { useConversations } from "./useConversations";
export type { UseConversationsOptions, UseConversationsReturn, ConversationItem } from "./useConversations";

export { useMessages } from "./useMessages";
export type { UseMessagesOptions, UseMessagesReturn } from "./useMessages";

export { useNewsfeed } from "./useNewsfeed";
export type { UseNewsfeedOptions, UseNewsfeedReturn, NewsfeedItem } from "./useNewsfeed";

export { useAudio } from "./useAudio";
export type { UseAudioOptions, UseAudioReturn } from "./useAudio";

export { useFriends } from "./useFriends";
export type { UseFriendsOptions, UseFriendsReturn } from "./useFriends";
