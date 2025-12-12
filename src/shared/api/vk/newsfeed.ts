/**
 * VK Newsfeed API
 * ===============
 *
 * Methods for working with VK newsfeed (news wall).
 */

import { vkApi } from "./client";
import type { VKNewsfeedResponse, VKUser, VKGroup, VKPost } from "./types";

export interface GetNewsfeedOptions {
  filters?: Array<"post" | "photo" | "photo_tag" | "wall_photo" | "friend" | "note" | "audio" | "video">;
  returnBanned?: boolean;
  startTime?: number; // Unix timestamp
  endTime?: number;
  maxPhotos?: number;
  sourceIds?: string; // user IDs and group IDs separated by commas, prefix groups with "-"
  startFrom?: string; // Cursor for pagination
  count?: number;
}

export interface GetRecommendedOptions {
  startTime?: number;
  endTime?: number;
  maxPhotos?: number;
  startFrom?: string;
  count?: number;
}

export interface GetCommentsOptions {
  count?: number;
  filters?: Array<"post" | "photo" | "video" | "topic" | "note">;
  reposts?: "wall" | "copies";
  startTime?: number;
  endTime?: number;
  lastCommentsCount?: number;
  startFrom?: string;
}

export interface NewsfeedItemLikes {
  type: "post" | "photo" | "video" | "comment";
  owner_id: number;
  item_id: number;
  date: number;
  copies?: {
    owner_id: number;
    post_id: number;
  }[];
}

/**
 * Get newsfeed
 */
export async function get(options: GetNewsfeedOptions = {}): Promise<VKNewsfeedResponse> {
  const {
    filters = ["post", "photo", "photo_tag", "wall_photo", "friend", "audio", "video"],
    returnBanned = false,
    startTime,
    endTime,
    maxPhotos = 5,
    sourceIds,
    startFrom,
    count = 30,
  } = options;

  return vkApi<VKNewsfeedResponse>("newsfeed.get", {
    filters: filters.join(","),
    return_banned: returnBanned ? 1 : 0,
    start_time: startTime,
    end_time: endTime,
    max_photos: maxPhotos,
    source_ids: sourceIds,
    start_from: startFrom,
    count,
  });
}

/**
 * Get recommended posts
 */
export async function getRecommended(options: GetRecommendedOptions = {}): Promise<VKNewsfeedResponse> {
  const { startTime, endTime, maxPhotos = 5, startFrom, count = 30 } = options;

  return vkApi<VKNewsfeedResponse>("newsfeed.getRecommended", {
    start_time: startTime,
    end_time: endTime,
    max_photos: maxPhotos,
    start_from: startFrom,
    count,
  });
}

/**
 * Get comments from newsfeed
 */
export async function getComments(options: GetCommentsOptions = {}): Promise<VKNewsfeedResponse> {
  const {
    count = 30,
    filters = ["post", "photo", "video"],
    reposts,
    startTime,
    endTime,
    lastCommentsCount,
    startFrom,
  } = options;

  return vkApi<VKNewsfeedResponse>("newsfeed.getComments", {
    count,
    filters: filters.join(","),
    reposts,
    start_time: startTime,
    end_time: endTime,
    last_comments_count: lastCommentsCount,
    start_from: startFrom,
  });
}

/**
 * Get mentions of the user
 */
export async function getMentions(
  options: {
    ownerId?: number;
    startTime?: number;
    endTime?: number;
    offset?: number;
    count?: number;
  } = {}
): Promise<{ count: number; items: VKPost[]; profiles?: VKUser[]; groups?: VKGroup[] }> {
  const { ownerId, startTime, endTime, offset = 0, count = 20 } = options;

  return vkApi("newsfeed.getMentions", {
    owner_id: ownerId,
    start_time: startTime,
    end_time: endTime,
    offset,
    count,
  });
}

/**
 * Get banned users and groups in newsfeed
 */
export async function getBanned(
  options: { extended?: boolean } = {}
): Promise<{
  members?: number[];
  groups?: number[];
  profiles?: VKUser[];
}> {
  const { extended = true } = options;

  return vkApi("newsfeed.getBanned", {
    extended: extended ? 1 : 0,
    fields: "photo_50,photo_100",
  });
}

/**
 * Add user or group to newsfeed ban
 */
export async function addBan(options: { userIds?: number[]; groupIds?: number[] } = {}): Promise<1> {
  const { userIds, groupIds } = options;

  return vkApi<1>("newsfeed.addBan", {
    user_ids: userIds?.join(","),
    group_ids: groupIds?.join(","),
  });
}

/**
 * Remove user or group from newsfeed ban
 */
export async function deleteBan(options: { userIds?: number[]; groupIds?: number[] } = {}): Promise<1> {
  const { userIds, groupIds } = options;

  return vkApi<1>("newsfeed.deleteBan", {
    user_ids: userIds?.join(","),
    group_ids: groupIds?.join(","),
  });
}

/**
 * Ignore item in newsfeed
 */
export async function ignoreItem(
  type: "wall" | "tag" | "profilephoto" | "video" | "photo" | "audio",
  ownerId: number,
  itemId: number
): Promise<1> {
  return vkApi<1>("newsfeed.ignoreItem", {
    type,
    owner_id: ownerId,
    item_id: itemId,
  });
}

/**
 * Unignore item in newsfeed
 */
export async function unignoreItem(
  type: "wall" | "tag" | "profilephoto" | "video" | "photo" | "audio",
  ownerId: number,
  itemId: number
): Promise<1> {
  return vkApi<1>("newsfeed.unignoreItem", {
    type,
    owner_id: ownerId,
    item_id: itemId,
  });
}

/**
 * Search posts in newsfeed
 */
export async function search(
  query: string,
  options: {
    extended?: boolean;
    count?: number;
    latitude?: number;
    longitude?: number;
    startTime?: number;
    endTime?: number;
    startFrom?: string;
  } = {}
): Promise<VKNewsfeedResponse & { total_count: number; suggested_queries?: string[] }> {
  const { extended = true, count = 30, latitude, longitude, startTime, endTime, startFrom } = options;

  return vkApi("newsfeed.search", {
    q: query,
    extended: extended ? 1 : 0,
    count,
    latitude,
    longitude,
    start_time: startTime,
    end_time: endTime,
    start_from: startFrom,
    fields: "photo_50,photo_100,verified",
  });
}

/**
 * Get newsfeed lists
 */
export async function getLists(
  options: { listIds?: number[]; extended?: boolean } = {}
): Promise<{
  count: number;
  items: Array<{
    id: number;
    title: string;
    no_reposts?: number;
    source_ids?: number[];
  }>;
}> {
  const { listIds, extended = true } = options;

  return vkApi("newsfeed.getLists", {
    list_ids: listIds?.join(","),
    extended: extended ? 1 : 0,
  });
}

/**
 * Create newsfeed list
 */
export async function saveList(
  title: string,
  options: { listId?: number; sourceIds?: number[]; noReposts?: boolean } = {}
): Promise<number> {
  const { listId, sourceIds, noReposts } = options;

  return vkApi<number>("newsfeed.saveList", {
    list_id: listId,
    title,
    source_ids: sourceIds?.join(","),
    no_reposts: noReposts ? 1 : undefined,
  });
}

/**
 * Delete newsfeed list
 */
export async function deleteList(listId: number): Promise<1> {
  return vkApi<1>("newsfeed.deleteList", {
    list_id: listId,
  });
}

/**
 * Unsubscribe from entity
 */
export async function unsubscribe(
  type: "note" | "photo" | "post" | "topic" | "video",
  ownerId: number,
  itemId: number
): Promise<1> {
  return vkApi<1>("newsfeed.unsubscribe", {
    type,
    owner_id: ownerId,
    item_id: itemId,
  });
}

/**
 * Get likes list from newsfeed
 */
export async function getLikes(
  options: {
    offset?: number;
    count?: number;
  } = {}
): Promise<{
  items: NewsfeedItemLikes[];
  profiles: VKUser[];
  groups: VKGroup[];
}> {
  const { offset = 0, count = 30 } = options;

  // This uses execute to get likes from recent items
  // VK doesn't have direct newsfeed.getLikes method
  return vkApi("execute", {
    code: `
      var feed = API.newsfeed.get({count: ${count}, offset: ${offset}});
      var likes = [];
      var i = 0;
      while (i < feed.items.length) {
        var item = feed.items[i];
        if (item.likes && item.likes.count > 0) {
          likes.push({
            type: item.type,
            owner_id: item.source_id,
            item_id: item.post_id,
            date: item.date,
            likes_count: item.likes.count
          });
        }
        i = i + 1;
      }
      return {items: likes, profiles: feed.profiles, groups: feed.groups};
    `,
  });
}
