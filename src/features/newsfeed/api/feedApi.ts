/**
 * Feed API
 * ========
 * VK Newsfeed and Wall API methods
 */

import { vkApi } from "@/shared/api/vk/client";
import type { NewsfeedResponse, FeedPost, VKGroup } from "../types";
import type { VKUser } from "@/shared/types";

// Newsfeed.get response
interface NewsfeedGetResponse {
  items: FeedPost[];
  profiles: VKUser[];
  groups: VKGroup[];
  next_from?: string;
}

// Wall.get response
interface WallGetResponse {
  count: number;
  items: FeedPost[];
}

export const feedApi = {
  /**
   * Get newsfeed items
   */
  getNewsfeed: async (
    startFrom?: string,
    count: number = 20
  ): Promise<NewsfeedResponse> => {
    const params: Record<string, string | number> = {
      count,
      filters: "post",
      fields: "photo_100,photo_200,name,screen_name",
    };

    if (startFrom) {
      params.start_from = startFrom;
    }

    return vkApi<NewsfeedGetResponse>("newsfeed.get", params);
  },

  /**
   * Get user/community wall posts
   */
  getWall: async (
    ownerId?: number,
    offset: number = 0,
    count: number = 20
  ): Promise<{ items: FeedPost[]; count: number }> => {
    const params: Record<string, string | number> = {
      count,
      offset,
      extended: 1,
      fields: "photo_100,photo_200,name,screen_name",
    };

    if (ownerId) {
      params.owner_id = ownerId;
    }

    return vkApi<WallGetResponse>("wall.get", params);
  },

  /**
   * Like a post
   */
  like: async (
    ownerId: number,
    itemId: number,
    type: "post" | "comment" | "photo" | "video" = "post"
  ): Promise<{ likes: number }> => {
    return vkApi<{ likes: number }>("likes.add", {
      type,
      owner_id: ownerId,
      item_id: itemId,
    });
  },

  /**
   * Unlike a post
   */
  unlike: async (
    ownerId: number,
    itemId: number,
    type: "post" | "comment" | "photo" | "video" = "post"
  ): Promise<{ likes: number }> => {
    return vkApi<{ likes: number }>("likes.delete", {
      type,
      owner_id: ownerId,
      item_id: itemId,
    });
  },

  /**
   * Repost a post
   */
  repost: async (
    objectId: string, // "wall{owner_id}_{post_id}"
    message?: string
  ): Promise<{ success: number; post_id: number; reposts_count: number }> => {
    const params: Record<string, string | number> = {
      object: objectId,
    };

    if (message) {
      params.message = message;
    }

    return vkApi<{ success: number; post_id: number; reposts_count: number }>(
      "wall.repost",
      params
    );
  },

  /**
   * Get post by ID
   */
  getById: async (
    posts: string // "{owner_id}_{post_id}" or multiple separated by comma
  ): Promise<FeedPost[]> => {
    return vkApi<FeedPost[]>("wall.getById", {
      posts,
      extended: 1,
      fields: "photo_100,photo_200,name,screen_name",
    });
  },
};
