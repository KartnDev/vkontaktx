/**
 * MESSENGER FEATURE MODULE
 * ========================
 *
 * This module handles all VK messaging functionality:
 * - Chat list (conversations)
 * - Message history
 * - Send messages
 * - Attachments (photos, documents)
 * - Message search
 * - Read/unread status
 * - Typing indicators
 *
 * Structure:
 * - components/  - UI components (ChatList, ChatWindow, MessageBubble, etc.)
 * - hooks/       - Custom hooks (useMessages, useChats, useTyping)
 * - api/         - VK API calls for messages
 * - store/       - State management (Zustand store)
 * - types/       - TypeScript types
 */

// Main component
export { Messenger } from "./components/Messenger";

// Individual components (for custom layouts)
export { ChatList } from "./components/ChatList";
export { ChatListItem } from "./components/ChatListItem";
export { ChatWindow, ChatWindowEmpty } from "./components/ChatWindow";
export { MessageBubble } from "./components/MessageBubble";
export { MessageInput } from "./components/MessageInput";
export { AttachmentPicker } from "./components/AttachmentPicker";
export { TypingIndicator } from "./components/TypingIndicator";

// Hooks
export { useChats } from "./hooks/useChats";
export { useMessages } from "./hooks/useMessages";
export { useTyping } from "./hooks/useTyping";

// Store
export { useMessengerStore } from "./store/messengerStore";

// API
export * as messagesApi from "./api/messagesApi";

// Types
export type {
  Chat,
  Message,
  ConversationWithProfile,
  VKGroup,
  GetConversationsResponse,
  GetHistoryResponse,
  SendMessageResponse,
  TypingActivity,
  PendingAttachment,
  MessageInputState,
  PaginationState,
  LongPollEventType,
  LongPollEvent,
  MessengerState,
  MessengerActions,
  MessengerStore,
} from "./types";
