/**
 * Feed Store
 * ==========
 * Zustand store for newsfeed state management
 */

import { create } from "zustand";
import type { FeedPost, FeedItemWithAuthor, VKGroup } from "../types";
import type { VKUser } from "@/shared/types";
import { feedApi } from "../api/feedApi";

interface FeedState {
  // Data
  posts: FeedItemWithAuthor[];
  profiles: Map<number, VKUser>;
  groups: Map<number, VKGroup>;

  // Pagination
  nextFrom: string | null;
  hasMore: boolean;

  // Loading states
  isLoading: boolean;
  isLoadingMore: boolean;
  isRefreshing: boolean;
  error: string | null;

  // Actions
  fetchFeed: () => Promise<void>;
  loadMore: () => Promise<void>;
  refresh: () => Promise<void>;
  toggleLike: (postId: number, ownerId: number) => Promise<void>;
  updatePostLikes: (postId: number, ownerId: number, likes: number, userLikes: 0 | 1) => void;
  reset: () => void;
}

// Helper to resolve author from profiles/groups
function resolveAuthor(
  fromId: number,
  profiles: Map<number, VKUser>,
  groups: Map<number, VKGroup>
): FeedItemWithAuthor["author"] {
  if (fromId > 0) {
    // User
    const user = profiles.get(fromId);
    return {
      id: fromId,
      name: user ? `${user.first_name} ${user.last_name}` : "Unknown User",
      photo: user?.photo_100 || user?.photo_200 || "",
      isGroup: false,
    };
  } else {
    // Group (negative ID)
    const group = groups.get(Math.abs(fromId));
    return {
      id: fromId,
      name: group?.name || "Unknown Community",
      photo: group?.photo_100 || group?.photo_200 || "",
      isGroup: true,
    };
  }
}

// Convert posts to items with author info
function enrichPosts(
  posts: FeedPost[],
  profiles: Map<number, VKUser>,
  groups: Map<number, VKGroup>
): FeedItemWithAuthor[] {
  return posts.map((post) => ({
    ...post,
    author: resolveAuthor(post.source_id || post.from_id, profiles, groups),
    copy_history: post.copy_history?.map((repost) => ({
      ...repost,
      author: resolveAuthor(repost.from_id || repost.owner_id, profiles, groups),
    })),
  }));
}

export const useFeedStore = create<FeedState>((set, get) => ({
  // Initial state
  posts: [],
  profiles: new Map(),
  groups: new Map(),
  nextFrom: null,
  hasMore: true,
  isLoading: false,
  isLoadingMore: false,
  isRefreshing: false,
  error: null,

  // Fetch initial feed
  fetchFeed: async () => {
    const { isLoading, posts } = get();
    if (isLoading || posts.length > 0) return;

    set({ isLoading: true, error: null });

    try {
      const response = await feedApi.getNewsfeed();

      // Build maps for profiles and groups
      const profiles = new Map<number, VKUser>();
      const groups = new Map<number, VKGroup>();

      response.profiles?.forEach((p) => profiles.set(p.id, p));
      response.groups?.forEach((g) => groups.set(g.id, g));

      const enrichedPosts = enrichPosts(response.items, profiles, groups);

      set({
        posts: enrichedPosts,
        profiles,
        groups,
        nextFrom: response.next_from || null,
        hasMore: !!response.next_from,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to load feed",
        isLoading: false,
      });
    }
  },

  // Load more posts
  loadMore: async () => {
    const { isLoadingMore, hasMore, nextFrom, profiles, groups } = get();
    if (isLoadingMore || !hasMore || !nextFrom) return;

    set({ isLoadingMore: true, error: null });

    try {
      const response = await feedApi.getNewsfeed(nextFrom);

      // Update profiles and groups maps
      const newProfiles = new Map(profiles);
      const newGroups = new Map(groups);

      response.profiles?.forEach((p) => newProfiles.set(p.id, p));
      response.groups?.forEach((g) => newGroups.set(g.id, g));

      const enrichedPosts = enrichPosts(response.items, newProfiles, newGroups);

      set((state) => ({
        posts: [...state.posts, ...enrichedPosts],
        profiles: newProfiles,
        groups: newGroups,
        nextFrom: response.next_from || null,
        hasMore: !!response.next_from,
        isLoadingMore: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to load more",
        isLoadingMore: false,
      });
    }
  },

  // Refresh feed
  refresh: async () => {
    const { isRefreshing } = get();
    if (isRefreshing) return;

    set({ isRefreshing: true, error: null });

    try {
      const response = await feedApi.getNewsfeed();

      const profiles = new Map<number, VKUser>();
      const groups = new Map<number, VKGroup>();

      response.profiles?.forEach((p) => profiles.set(p.id, p));
      response.groups?.forEach((g) => groups.set(g.id, g));

      const enrichedPosts = enrichPosts(response.items, profiles, groups);

      set({
        posts: enrichedPosts,
        profiles,
        groups,
        nextFrom: response.next_from || null,
        hasMore: !!response.next_from,
        isRefreshing: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to refresh",
        isRefreshing: false,
      });
    }
  },

  // Toggle like on a post (works locally, tries API if authenticated)
  toggleLike: async (postId: number, ownerId: number) => {
    const { posts } = get();
    const post = posts.find((p) => p.id === postId && p.owner_id === ownerId);
    if (!post) return;

    const isLiked = post.likes?.user_likes === 1;
    const newLikes = (post.likes?.count || 0) + (isLiked ? -1 : 1);
    const newUserLikes: 0 | 1 = isLiked ? 0 : 1;

    // Update locally immediately
    get().updatePostLikes(postId, ownerId, newLikes, newUserLikes);

    // Try API call (will fail if not authenticated, but that's ok)
    try {
      if (isLiked) {
        await feedApi.unlike(ownerId, postId);
      } else {
        await feedApi.like(ownerId, postId);
      }
    } catch {
      // API failed but local state is already updated - keep it
      // This allows the UI to work without authentication
    }
  },

  // Update post likes (used for optimistic updates)
  updatePostLikes: (postId: number, ownerId: number, likes: number, userLikes: 0 | 1) => {
    set((state) => ({
      posts: state.posts.map((p) =>
        p.id === postId && p.owner_id === ownerId
          ? {
              ...p,
              likes: {
                count: likes,
                user_likes: userLikes,
              },
            }
          : p
      ),
    }));
  },

  // Reset store
  reset: () => {
    set({
      posts: [],
      profiles: new Map(),
      groups: new Map(),
      nextFrom: null,
      hasMore: true,
      isLoading: false,
      isLoadingMore: false,
      isRefreshing: false,
      error: null,
    });
  },
}));
