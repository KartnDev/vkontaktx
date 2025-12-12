/**
 * Messages Hook
 * =============
 *
 * React hook for managing VK messages in a conversation.
 * Supports pagination, real-time updates and message actions.
 */

import { useState, useEffect, useCallback, useRef } from "react";
import { create } from "zustand";
import {
  getHistory,
  send as sendMessage,
  markAsRead as markRead,
  setActivity,
  edit as editMessage,
  deleteMessages,
} from "../vk/messages";
import { getLongPoll, parseMessageFlags } from "../vk/longpoll";
import type { VKMessage, VKUser, VKGetHistoryResponse } from "../vk/types";

// Check if we're in mock mode
const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

interface MessagesState {
  messages: Map<number, VKMessage[]>; // peerId -> messages
  profiles: Map<number, VKUser>;
  hasMore: Map<number, boolean>;
  setMessages: (peerId: number, messages: VKMessage[]) => void;
  addMessages: (peerId: number, messages: VKMessage[], prepend?: boolean) => void;
  updateMessage: (peerId: number, messageId: number, update: Partial<VKMessage>) => void;
  removeMessage: (peerId: number, messageId: number) => void;
  setProfiles: (profiles: VKUser[]) => void;
  setHasMore: (peerId: number, value: boolean) => void;
  clearMessages: (peerId: number) => void;
}

const useMessagesStore = create<MessagesState>((set) => ({
  messages: new Map(),
  profiles: new Map(),
  hasMore: new Map(),
  setMessages: (peerId, messages) =>
    set((state) => {
      const newMessages = new Map(state.messages);
      newMessages.set(peerId, messages);
      return { messages: newMessages };
    }),
  addMessages: (peerId, messages, prepend = false) =>
    set((state) => {
      const newMessages = new Map(state.messages);
      const existing = newMessages.get(peerId) || [];
      newMessages.set(
        peerId,
        prepend ? [...messages, ...existing] : [...existing, ...messages]
      );
      return { messages: newMessages };
    }),
  updateMessage: (peerId, messageId, update) =>
    set((state) => {
      const newMessages = new Map(state.messages);
      const existing = newMessages.get(peerId) || [];
      newMessages.set(
        peerId,
        existing.map((m) => (m.id === messageId ? { ...m, ...update } : m))
      );
      return { messages: newMessages };
    }),
  removeMessage: (peerId, messageId) =>
    set((state) => {
      const newMessages = new Map(state.messages);
      const existing = newMessages.get(peerId) || [];
      newMessages.set(
        peerId,
        existing.filter((m) => m.id !== messageId)
      );
      return { messages: newMessages };
    }),
  setProfiles: (profiles) =>
    set((state) => {
      const newProfiles = new Map(state.profiles);
      profiles.forEach((p) => newProfiles.set(p.id, p));
      return { profiles: newProfiles };
    }),
  setHasMore: (peerId, value) =>
    set((state) => {
      const newHasMore = new Map(state.hasMore);
      newHasMore.set(peerId, value);
      return { hasMore: newHasMore };
    }),
  clearMessages: (peerId) =>
    set((state) => {
      const newMessages = new Map(state.messages);
      newMessages.delete(peerId);
      const newHasMore = new Map(state.hasMore);
      newHasMore.delete(peerId);
      return { messages: newMessages, hasMore: newHasMore };
    }),
}));

export interface UseMessagesOptions {
  /** Number of messages per page */
  pageSize?: number;
  /** Auto-fetch on mount */
  autoFetch?: boolean;
  /** Auto-mark as read */
  autoMarkAsRead?: boolean;
}

export interface UseMessagesReturn {
  /** List of messages (newest last) */
  messages: VKMessage[];
  /** Whether there are older messages to load */
  hasMore: boolean;
  /** Whether initial data is loading */
  isLoading: boolean;
  /** Whether older messages are being fetched */
  isFetchingMore: boolean;
  /** Whether a message is being sent */
  isSending: boolean;
  /** Error message */
  error: string | null;
  /** Fetch messages (resets pagination) */
  fetch: () => Promise<void>;
  /** Fetch older messages */
  fetchMore: () => Promise<void>;
  /** Send a message */
  send: (text: string, options?: { replyTo?: number; attachment?: string }) => Promise<number | null>;
  /** Edit a message */
  edit: (messageId: number, text: string) => Promise<boolean>;
  /** Delete messages */
  remove: (messageIds: number[], deleteForAll?: boolean) => Promise<boolean>;
  /** Mark messages as read */
  markAsRead: () => Promise<void>;
  /** Set typing status */
  setTyping: () => Promise<void>;
  /** Get user by ID */
  getUser: (userId: number) => VKUser | undefined;
}

/**
 * Hook for managing VK messages in a conversation
 */
export function useMessages(peerId: number, options: UseMessagesOptions = {}): UseMessagesReturn {
  const { pageSize = 30, autoFetch = true, autoMarkAsRead = true } = options;

  const store = useMessagesStore();
  const messages = store.messages.get(peerId) || [];
  const hasMore = store.hasMore.get(peerId) ?? true;

  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const offsetRef = useRef(0);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPollUnsubscribeRef = useRef<(() => void) | null>(null);

  // Process response
  const processResponse = useCallback(
    (response: VKGetHistoryResponse) => {
      if (response.profiles) {
        store.setProfiles(response.profiles);
      }
      // Messages come in reverse order (newest first), we reverse to have oldest first
      return response.items.slice().reverse();
    },
    [store]
  );

  // Fetch messages
  const fetch = useCallback(async () => {
    if (!peerId) return;

    setIsLoading(true);
    setError(null);
    offsetRef.current = 0;

    try {
      let data: VKGetHistoryResponse;

      if (USE_MOCK) {
        const { getMockMessages } = await import("../mock/data");
        data = getMockMessages(peerId, 0, pageSize);
      } else {
        data = await getHistory(peerId, {
          offset: 0,
          count: pageSize,
        });
      }

      const processed = processResponse(data);
      store.setMessages(peerId, processed);
      store.setHasMore(peerId, data.count > pageSize);
      offsetRef.current = pageSize;

      // Auto-mark as read
      if (autoMarkAsRead && !USE_MOCK) {
        markRead(peerId).catch(console.error);
      }
    } catch (err) {
      console.error("Failed to fetch messages:", err);
      setError(err instanceof Error ? err.message : "Failed to load messages");
    } finally {
      setIsLoading(false);
    }
  }, [peerId, pageSize, autoMarkAsRead, processResponse, store]);

  // Fetch older messages
  const fetchMore = useCallback(async () => {
    if (!peerId || !hasMore || isFetchingMore) return;

    setIsFetchingMore(true);
    setError(null);

    try {
      let data: VKGetHistoryResponse;

      if (USE_MOCK) {
        const { getMockMessages } = await import("../mock/data");
        data = getMockMessages(peerId, offsetRef.current, pageSize);
      } else {
        data = await getHistory(peerId, {
          offset: offsetRef.current,
          count: pageSize,
        });
      }

      const processed = processResponse(data);
      // Prepend older messages
      store.addMessages(peerId, processed, true);
      store.setHasMore(peerId, offsetRef.current + pageSize < data.count);
      offsetRef.current += pageSize;
    } catch (err) {
      console.error("Failed to fetch more messages:", err);
      setError(err instanceof Error ? err.message : "Failed to load more messages");
    } finally {
      setIsFetchingMore(false);
    }
  }, [peerId, hasMore, isFetchingMore, pageSize, processResponse, store]);

  // Send message
  const send = useCallback(
    async (
      text: string,
      sendOptions?: { replyTo?: number; attachment?: string }
    ): Promise<number | null> => {
      if (!peerId || !text.trim()) return null;

      setIsSending(true);
      setError(null);

      try {
        if (USE_MOCK) {
          // Mock: add message locally
          const { createMockMessage } = await import("../mock/data");
          const mockMessage = createMockMessage(peerId, text, true);
          store.addMessages(peerId, [mockMessage], false);
          return mockMessage.id;
        }

        const messageId = await sendMessage(peerId, {
          message: text,
          replyTo: sendOptions?.replyTo,
          attachment: sendOptions?.attachment,
        });

        // Refresh to get the sent message with all data
        await fetch();

        return messageId;
      } catch (err) {
        console.error("Failed to send message:", err);
        setError(err instanceof Error ? err.message : "Failed to send message");
        return null;
      } finally {
        setIsSending(false);
      }
    },
    [peerId, fetch, store]
  );

  // Edit message
  const edit = useCallback(
    async (messageId: number, text: string): Promise<boolean> => {
      if (!peerId || !text.trim()) return false;

      setError(null);

      try {
        if (USE_MOCK) {
          store.updateMessage(peerId, messageId, { text });
          return true;
        }

        await editMessage(peerId, messageId, { message: text });
        store.updateMessage(peerId, messageId, { text });
        return true;
      } catch (err) {
        console.error("Failed to edit message:", err);
        setError(err instanceof Error ? err.message : "Failed to edit message");
        return false;
      }
    },
    [peerId, store]
  );

  // Delete messages
  const remove = useCallback(
    async (messageIds: number[], deleteForAll = false): Promise<boolean> => {
      if (!peerId || messageIds.length === 0) return false;

      setError(null);

      try {
        if (USE_MOCK) {
          messageIds.forEach((id) => store.removeMessage(peerId, id));
          return true;
        }

        await deleteMessages(messageIds, { deleteForAll });
        messageIds.forEach((id) => store.removeMessage(peerId, id));
        return true;
      } catch (err) {
        console.error("Failed to delete messages:", err);
        setError(err instanceof Error ? err.message : "Failed to delete messages");
        return false;
      }
    },
    [peerId, store]
  );

  // Mark as read
  const markAsReadHandler = useCallback(async () => {
    if (!peerId || USE_MOCK) return;

    try {
      await markRead(peerId);
    } catch (err) {
      console.error("Failed to mark as read:", err);
    }
  }, [peerId]);

  // Set typing status
  const setTyping = useCallback(async () => {
    if (!peerId || USE_MOCK) return;

    // Throttle typing status
    if (typingTimeoutRef.current) return;

    try {
      await setActivity(peerId, "typing");
      typingTimeoutRef.current = setTimeout(() => {
        typingTimeoutRef.current = null;
      }, 5000);
    } catch (err) {
      console.error("Failed to set typing:", err);
    }
  }, [peerId]);

  // Get user by ID
  const getUser = useCallback(
    (userId: number): VKUser | undefined => {
      return store.profiles.get(userId);
    },
    [store.profiles]
  );

  // Subscribe to Long Poll updates for this conversation
  useEffect(() => {
    if (!peerId || USE_MOCK) return;

    const longPoll = getLongPoll();

    // Handle new messages
    const unsubMessage = longPoll.on("message_new", (event) => {
      const data = event.data;
      if (data.peer_id !== peerId) return;

      const flags = parseMessageFlags(data.flags as number);

      // If it's an outgoing message, we already added it
      if (flags.outbox) return;

      // Refresh to get full message data
      fetch();
    });

    // Handle message edits
    const unsubEdit = longPoll.on("message_edit", (event) => {
      const data = event.data;
      if (data.peer_id !== peerId) return;

      store.updateMessage(peerId, data.message_id as number, {
        text: data.text as string,
      });
    });

    // Handle read status
    const unsubRead = longPoll.on("message_read_outgoing", (event) => {
      const data = event.data;
      if (data.peer_id !== peerId) return;
      // Could update read status on messages here
    });

    longPollUnsubscribeRef.current = () => {
      unsubMessage();
      unsubEdit();
      unsubRead();
    };

    return () => {
      longPollUnsubscribeRef.current?.();
    };
  }, [peerId, fetch, store]);

  // Auto-fetch on mount or peerId change
  useEffect(() => {
    if (autoFetch && peerId) {
      fetch();
    }

    return () => {
      // Clear typing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [autoFetch, peerId, fetch]);

  return {
    messages,
    hasMore,
    isLoading,
    isFetchingMore,
    isSending,
    error,
    fetch,
    fetchMore,
    send,
    edit,
    remove,
    markAsRead: markAsReadHandler,
    setTyping,
    getUser,
  };
}
