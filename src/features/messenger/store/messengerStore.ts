/**
 * Messenger Store (Zustand)
 * ==========================
 * State management for the messenger feature.
 */

import { create } from "zustand";
import * as api from "../api/messagesApi";
import type {
  Chat,
  Message,
  MessengerStore,
  MessageInputState,
  PaginationState,
  TypingActivity,
  VKMessage,
  VKUser,
  VKGroup,
  ConversationWithProfile,
} from "../types";

const CHATS_PAGE_SIZE = 20;
const MESSAGES_PAGE_SIZE = 50;
const TYPING_TIMEOUT = 5000; // 5 seconds

// Helper to convert API response to Chat
function conversationToChat(
  item: ConversationWithProfile,
  profiles?: VKUser[],
  groups?: VKGroup[]
): Chat {
  const { conversation, last_message } = item;
  const peerId = conversation.peer.id;
  const peerType = conversation.peer.type;

  let title = "";
  let photo: string | undefined;
  let isOnline = false;
  let lastSeen: number | undefined;

  if (peerType === "user") {
    const profile = profiles?.find((p) => p.id === peerId);
    if (profile) {
      title = `${profile.first_name} ${profile.last_name}`;
      photo = profile.photo_100 || profile.photo_200;
      isOnline = profile.online === 1;
      lastSeen = profile.last_seen?.time;
    }
  } else if (peerType === "group") {
    const groupId = Math.abs(peerId);
    const group = groups?.find((g) => g.id === groupId);
    if (group) {
      title = group.name;
      photo = group.photo_100 || group.photo_200;
    }
  } else if (peerType === "chat") {
    // For group chats, title comes from conversation settings
    title = `Chat ${conversation.peer.local_id}`;
  }

  return {
    id: peerId,
    type: peerType,
    title: title || `User ${peerId}`,
    photo,
    lastMessage: last_message,
    unreadCount: conversation.unread_count || 0,
    isOnline,
    lastSeen,
  };
}

// Initial state
const initialState = {
  // Chats
  chats: [] as Chat[],
  chatsLoading: false,
  chatsError: null as string | null,
  chatsPagination: {
    offset: 0,
    hasMore: true,
    isLoading: false,
  } as PaginationState,

  // Selected chat
  selectedChatId: null as number | null,

  // Messages
  messages: {} as Record<number, Message[]>,
  messagesLoading: {} as Record<number, boolean>,
  messagesError: {} as Record<number, string | null>,
  messagesPagination: {} as Record<number, PaginationState>,

  // Typing
  typingActivities: {} as Record<number, TypingActivity>,

  // Input state per chat
  inputStates: {} as Record<number, MessageInputState>,

  // Search
  searchQuery: "",
  searchResults: [] as Chat[],
};

export const useMessengerStore = create<MessengerStore>((set, get) => ({
  ...initialState,

  // Load chats
  loadChats: async (refresh = false) => {
    const { chatsLoading, chatsPagination } = get();

    if (chatsLoading) return;

    set({ chatsLoading: true, chatsError: null });

    try {
      const offset = refresh ? 0 : chatsPagination.offset;
      const response = await api.getConversations(offset, CHATS_PAGE_SIZE);

      const newChats = response.items.map((item) =>
        conversationToChat(item, response.profiles, response.groups)
      );

      set((state) => ({
        chats: refresh ? newChats : [...state.chats, ...newChats],
        chatsLoading: false,
        chatsPagination: {
          offset: offset + newChats.length,
          hasMore: newChats.length === CHATS_PAGE_SIZE,
          isLoading: false,
        },
      }));
    } catch (error) {
      set({
        chatsLoading: false,
        chatsError: error instanceof Error ? error.message : "Failed to load chats",
      });
    }
  },

  // Load more chats
  loadMoreChats: async () => {
    const { chatsPagination } = get();
    if (!chatsPagination.hasMore || chatsPagination.isLoading) return;
    await get().loadChats();
  },

  // Select chat
  selectChat: (chatId) => {
    set({ selectedChatId: chatId });

    // Load messages if not already loaded
    if (chatId && !get().messages[chatId]) {
      get().loadMessages(chatId);
    }
  },

  // Set search query
  setSearchQuery: async (query) => {
    set({ searchQuery: query });

    if (!query.trim()) {
      set({ searchResults: [] });
      return;
    }

    try {
      const response = await api.searchConversations(query);
      const results = response.items.map((item) =>
        conversationToChat(item, response.profiles, response.groups)
      );
      set({ searchResults: results });
    } catch {
      set({ searchResults: [] });
    }
  },

  // Load messages
  loadMessages: async (peerId, refresh = false) => {
    const { messagesLoading, messagesPagination } = get();

    if (messagesLoading[peerId]) return;

    set((state) => ({
      messagesLoading: { ...state.messagesLoading, [peerId]: true },
      messagesError: { ...state.messagesError, [peerId]: null },
    }));

    try {
      const pagination = messagesPagination[peerId] || {
        offset: 0,
        hasMore: true,
        isLoading: false,
      };
      const offset = refresh ? 0 : pagination.offset;
      const response = await api.getHistory(peerId, offset, MESSAGES_PAGE_SIZE);

      // Messages come in reverse order (newest first)
      const newMessages = response.items.map((msg) => ({
        ...msg,
        status: "read" as const,
      }));

      set((state) => ({
        messages: {
          ...state.messages,
          [peerId]: refresh
            ? newMessages
            : [...(state.messages[peerId] || []), ...newMessages],
        },
        messagesLoading: { ...state.messagesLoading, [peerId]: false },
        messagesPagination: {
          ...state.messagesPagination,
          [peerId]: {
            offset: offset + newMessages.length,
            hasMore: newMessages.length === MESSAGES_PAGE_SIZE,
            isLoading: false,
          },
        },
      }));

      // Mark messages as read
      if (response.items.length > 0) {
        api.markAsRead(peerId).catch(console.error);
      }
    } catch (error) {
      set((state) => ({
        messagesLoading: { ...state.messagesLoading, [peerId]: false },
        messagesError: {
          ...state.messagesError,
          [peerId]:
            error instanceof Error ? error.message : "Failed to load messages",
        },
      }));
    }
  },

  // Load more messages
  loadMoreMessages: async (peerId) => {
    const pagination = get().messagesPagination[peerId];
    if (!pagination?.hasMore || pagination.isLoading) return;
    await get().loadMessages(peerId);
  },

  // Send message
  sendMessage: async (peerId, text) => {
    if (!text.trim()) return;

    // Create optimistic message
    const optimisticMessage: Message = {
      id: Date.now(),
      date: Math.floor(Date.now() / 1000),
      peer_id: peerId,
      from_id: 0, // Will be current user
      text,
      random_id: Date.now(),
      attachments: [],
      out: 1,
      read_state: 0,
      status: "sending",
    };

    // Add optimistic message
    set((state) => ({
      messages: {
        ...state.messages,
        [peerId]: [optimisticMessage, ...(state.messages[peerId] || [])],
      },
    }));

    try {
      const response = await api.sendMessage(peerId, text);

      // Update message with real id
      set((state) => ({
        messages: {
          ...state.messages,
          [peerId]: (state.messages[peerId] || []).map((msg) =>
            msg.id === optimisticMessage.id
              ? { ...msg, id: response.message_id, status: "sent" as const }
              : msg
          ),
        },
      }));

      // Clear input
      get().clearInput(peerId);
    } catch (error) {
      // Mark message as error
      set((state) => ({
        messages: {
          ...state.messages,
          [peerId]: (state.messages[peerId] || []).map((msg) =>
            msg.id === optimisticMessage.id
              ? { ...msg, status: "error" as const }
              : msg
          ),
        },
      }));
      console.error("Failed to send message:", error);
    }
  },

  // Typing
  setTyping: (peerId, userIds) => {
    set((state) => ({
      typingActivities: {
        ...state.typingActivities,
        [peerId]: {
          peerId,
          userIds,
          timestamp: Date.now(),
        },
      },
    }));

    // Clear typing after timeout
    setTimeout(() => {
      const { typingActivities } = get();
      const activity = typingActivities[peerId];
      if (activity && Date.now() - activity.timestamp >= TYPING_TIMEOUT) {
        get().clearTyping(peerId);
      }
    }, TYPING_TIMEOUT);
  },

  clearTyping: (peerId) => {
    set((state) => {
      const { [peerId]: _, ...rest } = state.typingActivities;
      return { typingActivities: rest };
    });
  },

  sendTypingIndicator: async (peerId) => {
    try {
      await api.setActivity(peerId, "typing");
    } catch {
      // Ignore typing errors
    }
  },

  // Input
  setInputText: (peerId, text) => {
    set((state) => ({
      inputStates: {
        ...state.inputStates,
        [peerId]: {
          ...state.inputStates[peerId],
          text,
          attachments: state.inputStates[peerId]?.attachments || [],
        },
      },
    }));
  },

  addAttachment: (peerId, attachment) => {
    set((state) => ({
      inputStates: {
        ...state.inputStates,
        [peerId]: {
          ...state.inputStates[peerId],
          text: state.inputStates[peerId]?.text || "",
          attachments: [
            ...(state.inputStates[peerId]?.attachments || []),
            attachment,
          ],
        },
      },
    }));
  },

  removeAttachment: (peerId, attachmentId) => {
    set((state) => ({
      inputStates: {
        ...state.inputStates,
        [peerId]: {
          ...state.inputStates[peerId],
          text: state.inputStates[peerId]?.text || "",
          attachments: (state.inputStates[peerId]?.attachments || []).filter(
            (a) => a.id !== attachmentId
          ),
        },
      },
    }));
  },

  clearInput: (peerId) => {
    set((state) => ({
      inputStates: {
        ...state.inputStates,
        [peerId]: {
          text: "",
          attachments: [],
        },
      },
    }));
  },

  // Events
  handleNewMessage: (message: VKMessage) => {
    const peerId = message.peer_id;

    // Add message to the conversation
    set((state) => {
      const existingMessages = state.messages[peerId] || [];
      const messageExists = existingMessages.some((m) => m.id === message.id);

      if (messageExists) return state;

      return {
        messages: {
          ...state.messages,
          [peerId]: [{ ...message, status: "read" as const }, ...existingMessages],
        },
        // Update unread count if not current chat
        chats: state.chats.map((chat) =>
          chat.id === peerId
            ? {
                ...chat,
                lastMessage: message,
                unreadCount:
                  state.selectedChatId !== peerId && message.out === 0
                    ? (chat.unreadCount || 0) + 1
                    : chat.unreadCount,
              }
            : chat
        ),
      };
    });
  },

  handleReadMessages: (peerId, messageIds) => {
    set((state) => ({
      messages: {
        ...state.messages,
        [peerId]: (state.messages[peerId] || []).map((msg) =>
          messageIds.includes(msg.id)
            ? { ...msg, read_state: 1 as const, status: "read" as const }
            : msg
        ),
      },
      // Clear unread count
      chats: state.chats.map((chat) =>
        chat.id === peerId ? { ...chat, unreadCount: 0 } : chat
      ),
    }));
  },

  // Reset
  reset: () => {
    set(initialState);
  },
}));
