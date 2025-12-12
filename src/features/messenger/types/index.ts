/**
 * Messenger Types
 * ================
 * TypeScript types specific to the messenger feature.
 */

import type {
  VKUser,
  VKMessage,
  VKAttachment,
  VKConversation,
} from "@/shared/types";

// Re-export shared types
export type { VKUser, VKMessage, VKAttachment, VKConversation };

// Chat item in the list
export interface Chat {
  id: number; // peer_id
  type: "user" | "chat" | "group";
  title: string;
  photo?: string;
  lastMessage?: VKMessage;
  unreadCount: number;
  isOnline?: boolean;
  lastSeen?: number;
  isTyping?: boolean;
  typingUsers?: number[];
}

// Extended message with UI state
export interface Message extends VKMessage {
  status?: "sending" | "sent" | "delivered" | "read" | "error";
  isSelected?: boolean;
}

// Conversation with profile info
export interface ConversationWithProfile {
  conversation: VKConversation;
  last_message: VKMessage;
  profile?: VKUser;
  group?: VKGroup;
}

// VK Group (for group chats)
export interface VKGroup {
  id: number;
  name: string;
  screen_name: string;
  photo_50?: string;
  photo_100?: string;
  photo_200?: string;
}

// API Response types
export interface GetConversationsResponse {
  count: number;
  items: ConversationWithProfile[];
  profiles?: VKUser[];
  groups?: VKGroup[];
}

export interface GetHistoryResponse {
  count: number;
  items: VKMessage[];
  profiles?: VKUser[];
  groups?: VKGroup[];
}

export interface SendMessageResponse {
  peer_id: number;
  message_id: number;
  conversation_message_id: number;
}

// Typing activity
export interface TypingActivity {
  peerId: number;
  userIds: number[];
  timestamp: number;
}

// Attachment types for sending
export interface PendingAttachment {
  id: string;
  type: "photo" | "doc" | "video" | "audio";
  file?: File;
  preview?: string;
  uploadProgress?: number;
  uploaded?: boolean;
  vkAttachment?: string; // VK attachment string like "photo123_456"
}

// Message input state
export interface MessageInputState {
  text: string;
  attachments: PendingAttachment[];
  replyTo?: Message;
  forwardMessages?: number[];
  isRecording?: boolean;
}

// Pagination state
export interface PaginationState {
  offset: number;
  hasMore: boolean;
  isLoading: boolean;
}

// Long poll event types
export type LongPollEventType =
  | "new_message"
  | "edit_message"
  | "read_incoming"
  | "read_outgoing"
  | "typing"
  | "online"
  | "offline";

export interface LongPollEvent {
  type: LongPollEventType;
  data: unknown;
}

// Messenger store state
export interface MessengerState {
  // Chats
  chats: Chat[];
  chatsLoading: boolean;
  chatsError: string | null;
  chatsPagination: PaginationState;

  // Selected chat
  selectedChatId: number | null;

  // Messages
  messages: Record<number, Message[]>; // peerId -> messages
  messagesLoading: Record<number, boolean>;
  messagesError: Record<number, string | null>;
  messagesPagination: Record<number, PaginationState>;

  // Typing
  typingActivities: Record<number, TypingActivity>;

  // Input state per chat
  inputStates: Record<number, MessageInputState>;

  // Search
  searchQuery: string;
  searchResults: Chat[];
}

// Store actions
export interface MessengerActions {
  // Chats
  loadChats: (refresh?: boolean) => Promise<void>;
  loadMoreChats: () => Promise<void>;
  selectChat: (chatId: number | null) => void;
  setSearchQuery: (query: string) => void;

  // Messages
  loadMessages: (peerId: number, refresh?: boolean) => Promise<void>;
  loadMoreMessages: (peerId: number) => Promise<void>;
  sendMessage: (peerId: number, text: string) => Promise<void>;

  // Typing
  setTyping: (peerId: number, userIds: number[]) => void;
  clearTyping: (peerId: number) => void;
  sendTypingIndicator: (peerId: number) => void;

  // Input
  setInputText: (peerId: number, text: string) => void;
  addAttachment: (peerId: number, attachment: PendingAttachment) => void;
  removeAttachment: (peerId: number, attachmentId: string) => void;
  clearInput: (peerId: number) => void;

  // Events
  handleNewMessage: (message: VKMessage) => void;
  handleReadMessages: (peerId: number, messageIds: number[]) => void;

  // Reset
  reset: () => void;
}

export type MessengerStore = MessengerState & MessengerActions;
