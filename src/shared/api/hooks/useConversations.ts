/**
 * Conversations Hook
 * ==================
 *
 * React hook for managing VK conversations (dialogs).
 * Supports pagination, real-time updates and filtering.
 */

import { useState, useEffect, useCallback, useRef } from "react";
import { create } from "zustand";
import { getConversations as fetchConversations } from "../vk/messages";
import { getLongPoll } from "../vk/longpoll";
import type {
  VKConversationWithLastMessage,
  VKUser,
  VKGroup,
  VKGetConversationsResponse,
} from "../vk/types";

// Check if we're in mock mode
const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export interface ConversationItem extends VKConversationWithLastMessage {
  /** Resolved user profile (for direct messages) */
  user?: VKUser;
  /** Resolved group profile (for group messages) */
  group?: VKGroup;
}

interface ConversationsState {
  items: ConversationItem[];
  profiles: Map<number, VKUser>;
  groups: Map<number, VKGroup>;
  totalCount: number;
  unreadCount: number;
  hasMore: boolean;
  setItems: (items: ConversationItem[]) => void;
  addItems: (items: ConversationItem[]) => void;
  updateItem: (peerId: number, update: Partial<ConversationItem>) => void;
  setProfiles: (profiles: VKUser[]) => void;
  setGroups: (groups: VKGroup[]) => void;
  setTotalCount: (count: number) => void;
  setUnreadCount: (count: number) => void;
  setHasMore: (value: boolean) => void;
  reset: () => void;
}

const useConversationsStore = create<ConversationsState>((set) => ({
  items: [],
  profiles: new Map(),
  groups: new Map(),
  totalCount: 0,
  unreadCount: 0,
  hasMore: true,
  setItems: (items) => set({ items }),
  addItems: (items) =>
    set((state) => ({
      items: [...state.items, ...items],
    })),
  updateItem: (peerId, update) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.conversation.peer.id === peerId ? { ...item, ...update } : item
      ),
    })),
  setProfiles: (profiles) =>
    set((state) => {
      const newProfiles = new Map(state.profiles);
      profiles.forEach((p) => newProfiles.set(p.id, p));
      return { profiles: newProfiles };
    }),
  setGroups: (groups) =>
    set((state) => {
      const newGroups = new Map(state.groups);
      groups.forEach((g) => newGroups.set(g.id, g));
      return { groups: newGroups };
    }),
  setTotalCount: (count) => set({ totalCount: count }),
  setUnreadCount: (count) => set({ unreadCount: count }),
  setHasMore: (value) => set({ hasMore: value }),
  reset: () =>
    set({
      items: [],
      profiles: new Map(),
      groups: new Map(),
      totalCount: 0,
      unreadCount: 0,
      hasMore: true,
    }),
}));

export interface UseConversationsOptions {
  /** Number of conversations per page */
  pageSize?: number;
  /** Filter: all, unread, important, unanswered */
  filter?: "all" | "unread" | "important" | "unanswered";
  /** Auto-fetch on mount */
  autoFetch?: boolean;
}

export interface UseConversationsReturn {
  /** List of conversations */
  conversations: ConversationItem[];
  /** Total count of conversations */
  totalCount: number;
  /** Unread conversations count */
  unreadCount: number;
  /** Whether there are more conversations to load */
  hasMore: boolean;
  /** Whether initial data is loading */
  isLoading: boolean;
  /** Whether more data is being fetched */
  isFetchingMore: boolean;
  /** Error message */
  error: string | null;
  /** Fetch conversations (resets pagination) */
  fetch: () => Promise<void>;
  /** Fetch more conversations */
  fetchMore: () => Promise<void>;
  /** Refresh conversations */
  refresh: () => Promise<void>;
  /** Get user by ID */
  getUser: (userId: number) => VKUser | undefined;
  /** Get group by ID */
  getGroup: (groupId: number) => VKGroup | undefined;
}

/**
 * Hook for managing VK conversations
 */
export function useConversations(options: UseConversationsOptions = {}): UseConversationsReturn {
  const { pageSize = 20, filter = "all", autoFetch = true } = options;

  const {
    items,
    profiles,
    groups,
    totalCount,
    unreadCount,
    hasMore,
    setItems,
    addItems,
    setProfiles,
    setGroups,
    setTotalCount,
    setUnreadCount,
    setHasMore,
    reset,
  } = useConversationsStore();

  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const offsetRef = useRef(0);
  const longPollUnsubscribeRef = useRef<(() => void) | null>(null);

  // Process response and resolve profiles
  const processResponse = useCallback(
    (response: VKGetConversationsResponse): ConversationItem[] => {
      // Store profiles and groups
      if (response.profiles) {
        setProfiles(response.profiles);
      }
      if (response.groups) {
        setGroups(response.groups);
      }

      // Resolve user/group for each conversation
      return response.items.map((item): ConversationItem => {
        const peerId = item.conversation.peer.id;
        const peerType = item.conversation.peer.type;

        let user: VKUser | undefined;
        let group: VKGroup | undefined;

        if (peerType === "user") {
          user = response.profiles?.find((p) => p.id === peerId);
        } else if (peerType === "group") {
          // Group IDs are negative in peer_id
          group = response.groups?.find((g) => g.id === Math.abs(peerId));
        }

        return {
          ...item,
          user,
          group,
        };
      });
    },
    [setProfiles, setGroups]
  );

  // Fetch conversations
  const fetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    offsetRef.current = 0;

    try {
      let data: VKGetConversationsResponse;

      if (USE_MOCK) {
        const { getMockConversations } = await import("../mock/data");
        data = getMockConversations(0, pageSize);
      } else {
        data = await fetchConversations({
          offset: 0,
          count: pageSize,
          filter,
        });
      }

      const processed = processResponse(data);
      setItems(processed);
      setTotalCount(data.count);
      setUnreadCount(data.unread_count || 0);
      setHasMore(data.count > pageSize);
      offsetRef.current = pageSize;
    } catch (err) {
      console.error("Failed to fetch conversations:", err);
      setError(err instanceof Error ? err.message : "Failed to load conversations");
    } finally {
      setIsLoading(false);
    }
  }, [pageSize, filter, processResponse, setItems, setTotalCount, setUnreadCount, setHasMore]);

  // Fetch more conversations
  const fetchMore = useCallback(async () => {
    if (!hasMore || isFetchingMore) return;

    setIsFetchingMore(true);
    setError(null);

    try {
      let data: VKGetConversationsResponse;

      if (USE_MOCK) {
        const { getMockConversations } = await import("../mock/data");
        data = getMockConversations(offsetRef.current, pageSize);
      } else {
        data = await fetchConversations({
          offset: offsetRef.current,
          count: pageSize,
          filter,
        });
      }

      const processed = processResponse(data);
      addItems(processed);
      setHasMore(offsetRef.current + pageSize < data.count);
      offsetRef.current += pageSize;
    } catch (err) {
      console.error("Failed to fetch more conversations:", err);
      setError(err instanceof Error ? err.message : "Failed to load more conversations");
    } finally {
      setIsFetchingMore(false);
    }
  }, [hasMore, isFetchingMore, pageSize, filter, processResponse, addItems, setHasMore]);

  // Refresh conversations
  const refresh = useCallback(async () => {
    reset();
    await fetch();
  }, [reset, fetch]);

  // Get user by ID
  const getUser = useCallback(
    (userId: number): VKUser | undefined => {
      return profiles.get(userId);
    },
    [profiles]
  );

  // Get group by ID
  const getGroup = useCallback(
    (groupId: number): VKGroup | undefined => {
      return groups.get(Math.abs(groupId));
    },
    [groups]
  );

  // Subscribe to Long Poll updates
  useEffect(() => {
    if (USE_MOCK) return;

    const longPoll = getLongPoll();

    // Handle new messages
    const unsubMessage = longPoll.on("message_new", () => {
      // Refresh conversations to get updated order and last message
      // In production, you might want to update specific conversation instead
      refresh();
    });

    // Handle unread count changes
    const unsubUnread = longPoll.on("unread_count", (event) => {
      setUnreadCount(event.data.count as number);
    });

    longPollUnsubscribeRef.current = () => {
      unsubMessage();
      unsubUnread();
    };

    return () => {
      longPollUnsubscribeRef.current?.();
    };
  }, [refresh, setUnreadCount]);

  // Auto-fetch on mount
  useEffect(() => {
    if (autoFetch) {
      fetch();
    }

    return () => {
      // Cleanup on unmount
    };
  }, [autoFetch, fetch]);

  return {
    conversations: items,
    totalCount,
    unreadCount,
    hasMore,
    isLoading,
    isFetchingMore,
    error,
    fetch,
    fetchMore,
    refresh,
    getUser,
    getGroup,
  };
}
