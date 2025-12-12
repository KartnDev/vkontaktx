/**
 * Friends Hook
 * ============
 *
 * React hook for VK friends list.
 */

import { useState, useCallback, useRef, useEffect } from "react";
import { friendsApi } from "../vk";
import { getLongPoll } from "../vk/longpoll";
import type { VKUser, VKGetFriendsResponse } from "../vk/types";

// Check if we're in mock mode
const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export interface UseFriendsOptions {
  /** User ID (current user if not specified) */
  userId?: number;
  /** Sort order */
  order?: "name" | "hints";
  /** Number of friends per page */
  pageSize?: number;
  /** Auto-fetch on mount */
  autoFetch?: boolean;
}

export interface UseFriendsReturn {
  /** List of friends */
  friends: VKUser[];
  /** Online friends IDs */
  onlineFriends: number[];
  /** Total friends count */
  totalCount: number;
  /** Whether there are more friends to load */
  hasMore: boolean;
  /** Whether initial data is loading */
  isLoading: boolean;
  /** Whether more data is being fetched */
  isFetchingMore: boolean;
  /** Error message */
  error: string | null;
  /** Fetch friends (resets pagination) */
  fetch: () => Promise<void>;
  /** Fetch more friends */
  fetchMore: () => Promise<void>;
  /** Fetch online friends */
  fetchOnline: () => Promise<void>;
  /** Search friends by query */
  search: (query: string) => Promise<VKUser[]>;
  /** Add friend */
  addFriend: (userId: number) => Promise<boolean>;
  /** Remove friend */
  removeFriend: (userId: number) => Promise<boolean>;
  /** Check if user is online */
  isOnline: (userId: number) => boolean;
}

/**
 * Hook for VK friends
 */
export function useFriends(options: UseFriendsOptions = {}): UseFriendsReturn {
  const { userId, order = "hints", pageSize = 50, autoFetch = true } = options;

  const [friends, setFriends] = useState<VKUser[]>([]);
  const [onlineFriends, setOnlineFriends] = useState<number[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const offsetRef = useRef(0);

  // Fetch friends
  const fetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    offsetRef.current = 0;

    try {
      let data: VKGetFriendsResponse;

      if (USE_MOCK) {
        const { getMockFriends } = await import("../mock/data");
        data = getMockFriends(0, pageSize);
      } else {
        data = await friendsApi.get({
          userId,
          order,
          offset: 0,
          count: pageSize,
        });
      }

      setFriends(data.items);
      setTotalCount(data.count);
      setHasMore(data.count > pageSize);
      offsetRef.current = pageSize;
    } catch (err) {
      console.error("Failed to fetch friends:", err);
      setError(err instanceof Error ? err.message : "Failed to load friends");
    } finally {
      setIsLoading(false);
    }
  }, [userId, order, pageSize]);

  // Fetch more friends
  const fetchMore = useCallback(async () => {
    if (!hasMore || isFetchingMore) return;

    setIsFetchingMore(true);
    setError(null);

    try {
      let data: VKGetFriendsResponse;

      if (USE_MOCK) {
        const { getMockFriends } = await import("../mock/data");
        data = getMockFriends(offsetRef.current, pageSize);
      } else {
        data = await friendsApi.get({
          userId,
          order,
          offset: offsetRef.current,
          count: pageSize,
        });
      }

      setFriends((prev) => [...prev, ...data.items]);
      setHasMore(offsetRef.current + pageSize < data.count);
      offsetRef.current += pageSize;
    } catch (err) {
      console.error("Failed to fetch more friends:", err);
      setError(err instanceof Error ? err.message : "Failed to load more friends");
    } finally {
      setIsFetchingMore(false);
    }
  }, [hasMore, isFetchingMore, userId, order, pageSize]);

  // Fetch online friends
  const fetchOnline = useCallback(async () => {
    try {
      if (USE_MOCK) {
        const { getMockOnlineFriends } = await import("../mock/data");
        setOnlineFriends(getMockOnlineFriends());
        return;
      }

      const data = await friendsApi.getOnline({ userId });
      setOnlineFriends([...data.online, ...data.online_mobile]);
    } catch (err) {
      console.error("Failed to fetch online friends:", err);
    }
  }, [userId]);

  // Search friends
  const search = useCallback(
    async (query: string): Promise<VKUser[]> => {
      if (!query.trim()) return friends;

      try {
        if (USE_MOCK) {
          // Simple local search for mock
          const q = query.toLowerCase();
          return friends.filter(
            (f) =>
              f.first_name.toLowerCase().includes(q) ||
              f.last_name.toLowerCase().includes(q)
          );
        }

        const data = await friendsApi.search({
          userId,
          query,
          count: pageSize,
        });

        return data.items;
      } catch (err) {
        console.error("Failed to search friends:", err);
        return [];
      }
    },
    [userId, pageSize, friends]
  );

  // Add friend
  const addFriend = useCallback(async (targetUserId: number): Promise<boolean> => {
    if (USE_MOCK) return true;

    try {
      await friendsApi.add(targetUserId);
      return true;
    } catch (err) {
      console.error("Failed to add friend:", err);
      return false;
    }
  }, []);

  // Remove friend
  const removeFriend = useCallback(
    async (targetUserId: number): Promise<boolean> => {
      if (USE_MOCK) {
        setFriends((prev) => prev.filter((f) => f.id !== targetUserId));
        return true;
      }

      try {
        await friendsApi.remove(targetUserId);
        setFriends((prev) => prev.filter((f) => f.id !== targetUserId));
        setTotalCount((prev) => prev - 1);
        return true;
      } catch (err) {
        console.error("Failed to remove friend:", err);
        return false;
      }
    },
    []
  );

  // Check if user is online
  const isOnline = useCallback(
    (checkUserId: number): boolean => {
      return onlineFriends.includes(checkUserId);
    },
    [onlineFriends]
  );

  // Subscribe to Long Poll for online status updates
  useEffect(() => {
    if (USE_MOCK) return;

    const longPoll = getLongPoll();

    const unsubOnline = longPoll.on("user_online", (event) => {
      const onlineUserId = event.data.user_id as number;
      setOnlineFriends((prev) => {
        if (prev.includes(onlineUserId)) return prev;
        return [...prev, onlineUserId];
      });
    });

    const unsubOffline = longPoll.on("user_offline", (event) => {
      const offlineUserId = event.data.user_id as number;
      setOnlineFriends((prev) => prev.filter((id) => id !== offlineUserId));
    });

    return () => {
      unsubOnline();
      unsubOffline();
    };
  }, []);

  // Auto-fetch on mount
  useEffect(() => {
    if (autoFetch) {
      fetch();
      fetchOnline();
    }
  }, [autoFetch, fetch, fetchOnline]);

  return {
    friends,
    onlineFriends,
    totalCount,
    hasMore,
    isLoading,
    isFetchingMore,
    error,
    fetch,
    fetchMore,
    fetchOnline,
    search,
    addFriend,
    removeFriend,
    isOnline,
  };
}
