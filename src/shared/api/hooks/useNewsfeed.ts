/**
 * Newsfeed Hook
 * =============
 *
 * React hook for VK newsfeed with infinite scroll support.
 */

import { useState, useCallback, useRef, useEffect } from "react";
import { newsfeedApi } from "../vk";
import type { VKNewsfeedItem, VKUser, VKGroup, VKNewsfeedResponse } from "../vk/types";

// Check if we're in mock mode
const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export interface NewsfeedItem extends VKNewsfeedItem {
  /** Resolved user profile (for user posts) */
  user?: VKUser;
  /** Resolved group profile (for group posts) */
  group?: VKGroup;
}

export interface UseNewsfeedOptions {
  /** Number of items per page */
  pageSize?: number;
  /** Filter types */
  filters?: Array<"post" | "photo" | "photo_tag" | "wall_photo" | "friend" | "audio" | "video">;
  /** Auto-fetch on mount */
  autoFetch?: boolean;
  /** Use recommended feed instead of main */
  recommended?: boolean;
}

export interface UseNewsfeedReturn {
  /** List of newsfeed items */
  items: NewsfeedItem[];
  /** Whether there are more items to load */
  hasMore: boolean;
  /** Whether initial data is loading */
  isLoading: boolean;
  /** Whether more data is being fetched */
  isFetchingMore: boolean;
  /** Whether feed is refreshing */
  isRefreshing: boolean;
  /** Error message */
  error: string | null;
  /** Fetch newsfeed (resets pagination) */
  fetch: () => Promise<void>;
  /** Fetch more items (infinite scroll) */
  fetchMore: () => Promise<void>;
  /** Refresh newsfeed */
  refresh: () => Promise<void>;
  /** Get user by ID */
  getUser: (userId: number) => VKUser | undefined;
  /** Get group by ID */
  getGroup: (groupId: number) => VKGroup | undefined;
}

/**
 * Hook for VK newsfeed with infinite scroll
 */
export function useNewsfeed(options: UseNewsfeedOptions = {}): UseNewsfeedReturn {
  const {
    pageSize = 30,
    filters = ["post", "photo", "wall_photo"],
    autoFetch = true,
    recommended = false,
  } = options;

  const [items, setItems] = useState<NewsfeedItem[]>([]);
  const [profiles, setProfiles] = useState<Map<number, VKUser>>(new Map());
  const [groups, setGroups] = useState<Map<number, VKGroup>>(new Map());
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nextFromRef = useRef<string | undefined>(undefined);

  // Process response and resolve profiles
  const processResponse = useCallback(
    (response: VKNewsfeedResponse): NewsfeedItem[] => {
      // Store profiles and groups
      if (response.profiles) {
        setProfiles((prev) => {
          const newProfiles = new Map(prev);
          response.profiles.forEach((p) => newProfiles.set(p.id, p));
          return newProfiles;
        });
      }
      if (response.groups) {
        setGroups((prev) => {
          const newGroups = new Map(prev);
          response.groups.forEach((g) => newGroups.set(g.id, g));
          return newGroups;
        });
      }

      // Update next_from cursor
      nextFromRef.current = response.next_from;

      // Resolve user/group for each item
      return response.items.map((item): NewsfeedItem => {
        const sourceId = item.source_id;
        let user: VKUser | undefined;
        let group: VKGroup | undefined;

        if (sourceId > 0) {
          user = response.profiles?.find((p) => p.id === sourceId);
        } else {
          group = response.groups?.find((g) => g.id === Math.abs(sourceId));
        }

        return {
          ...item,
          user,
          group,
        };
      });
    },
    []
  );

  // Fetch newsfeed
  const fetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    nextFromRef.current = undefined;

    try {
      let data: VKNewsfeedResponse;

      if (USE_MOCK) {
        const { getMockNewsfeed } = await import("../mock/data");
        data = getMockNewsfeed(pageSize);
      } else {
        if (recommended) {
          data = await newsfeedApi.getRecommended({ count: pageSize });
        } else {
          data = await newsfeedApi.get({ filters, count: pageSize });
        }
      }

      const processed = processResponse(data);
      setItems(processed);
      setHasMore(!!data.next_from);
    } catch (err) {
      console.error("Failed to fetch newsfeed:", err);
      setError(err instanceof Error ? err.message : "Failed to load newsfeed");
    } finally {
      setIsLoading(false);
    }
  }, [pageSize, filters, recommended, processResponse]);

  // Fetch more items
  const fetchMore = useCallback(async () => {
    if (!hasMore || isFetchingMore || !nextFromRef.current) return;

    setIsFetchingMore(true);
    setError(null);

    try {
      let data: VKNewsfeedResponse;

      if (USE_MOCK) {
        const { getMockNewsfeed } = await import("../mock/data");
        data = getMockNewsfeed(pageSize, nextFromRef.current);
      } else {
        if (recommended) {
          data = await newsfeedApi.getRecommended({
            count: pageSize,
            startFrom: nextFromRef.current,
          });
        } else {
          data = await newsfeedApi.get({
            filters,
            count: pageSize,
            startFrom: nextFromRef.current,
          });
        }
      }

      const processed = processResponse(data);
      setItems((prev) => [...prev, ...processed]);
      setHasMore(!!data.next_from);
    } catch (err) {
      console.error("Failed to fetch more newsfeed:", err);
      setError(err instanceof Error ? err.message : "Failed to load more");
    } finally {
      setIsFetchingMore(false);
    }
  }, [hasMore, isFetchingMore, pageSize, filters, recommended, processResponse]);

  // Refresh newsfeed
  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetch();
    setIsRefreshing(false);
  }, [fetch]);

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

  // Auto-fetch on mount
  useEffect(() => {
    if (autoFetch) {
      fetch();
    }
  }, [autoFetch, fetch]);

  return {
    items,
    hasMore,
    isLoading,
    isFetchingMore,
    isRefreshing,
    error,
    fetch,
    fetchMore,
    refresh,
    getUser,
    getGroup,
  };
}
