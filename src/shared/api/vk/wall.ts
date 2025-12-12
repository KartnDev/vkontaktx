/**
 * VK Wall API
 * ===========
 *
 * Methods for working with VK wall posts.
 */

import { vkApi } from "./client";
import type { VKPost, VKComment, VKUser, VKGroup, VKGetWallResponse } from "./types";

export interface GetWallOptions {
  ownerId?: number; // User or group ID (negative for groups)
  domain?: string; // Short name instead of ownerId
  offset?: number;
  count?: number;
  filter?: "all" | "owner" | "others" | "postponed" | "suggests";
}

export interface GetCommentsOptions {
  ownerId: number;
  postId: number;
  needLikes?: boolean;
  startCommentId?: number;
  offset?: number;
  count?: number;
  sort?: "asc" | "desc";
  previewLength?: number;
  extended?: boolean;
  threadItemsCount?: number;
}

export interface CreatePostOptions {
  ownerId?: number; // User or group ID (negative for groups)
  friendsOnly?: boolean;
  fromGroup?: boolean;
  message?: string;
  attachments?: string[]; // photo123_456,video123_456 format
  services?: string; // Services to export (twitter, facebook)
  signed?: boolean;
  publishDate?: number; // Unix timestamp for postponed post
  lat?: number;
  long?: number;
  placeId?: number;
  postId?: number; // For editing
  guid?: string;
  markAsAds?: boolean;
  closeComments?: boolean;
  donutPaidDuration?: number;
  muteNotifications?: boolean;
  copyright?: string; // URL
}

export interface CreateCommentOptions {
  ownerId: number;
  postId: number;
  fromGroup?: number; // Group ID if commenting as group
  message?: string;
  replyToComment?: number;
  attachments?: string[];
  stickerId?: number;
  guid?: string;
}

/**
 * Get wall posts
 */
export async function get(options: GetWallOptions = {}): Promise<VKGetWallResponse> {
  const { ownerId, domain, offset = 0, count = 20, filter = "all" } = options;

  return vkApi<VKGetWallResponse>("wall.get", {
    owner_id: ownerId,
    domain,
    offset,
    count,
    filter,
    extended: 1,
    fields: "photo_50,photo_100,verified",
  });
}

/**
 * Get wall post by ID
 */
export async function getById(
  posts: string[], // format: "owner_id_post_id" or "owner_id_post_id_access_key"
  options: { extended?: boolean; copyHistoryDepth?: number } = {}
): Promise<{ items: VKPost[]; profiles?: VKUser[]; groups?: VKGroup[] }> {
  const { extended = true, copyHistoryDepth = 2 } = options;

  return vkApi("wall.getById", {
    posts: posts.join(","),
    extended: extended ? 1 : 0,
    copy_history_depth: copyHistoryDepth,
    fields: "photo_50,photo_100,verified",
  });
}

/**
 * Create wall post
 */
export async function post(options: CreatePostOptions = {}): Promise<{ post_id: number }> {
  const {
    ownerId,
    friendsOnly = false,
    fromGroup = false,
    message,
    attachments,
    services,
    signed = false,
    publishDate,
    lat,
    long,
    placeId,
    postId,
    guid,
    markAsAds = false,
    closeComments = false,
    muteNotifications = false,
    copyright,
  } = options;

  return vkApi("wall.post", {
    owner_id: ownerId,
    friends_only: friendsOnly ? 1 : 0,
    from_group: fromGroup ? 1 : 0,
    message,
    attachments: attachments?.join(","),
    services,
    signed: signed ? 1 : 0,
    publish_date: publishDate,
    lat,
    long,
    place_id: placeId,
    post_id: postId,
    guid,
    mark_as_ads: markAsAds ? 1 : 0,
    close_comments: closeComments ? 1 : 0,
    mute_notifications: muteNotifications ? 1 : 0,
    copyright,
  });
}

/**
 * Edit wall post
 */
export async function edit(
  postId: number,
  options: CreatePostOptions = {}
): Promise<{ post_id: number }> {
  return post({ ...options, postId });
}

/**
 * Delete wall post
 */
export async function deletePost(ownerId: number, postId: number): Promise<1> {
  return vkApi<1>("wall.delete", {
    owner_id: ownerId,
    post_id: postId,
  });
}

/**
 * Restore deleted wall post
 */
export async function restore(ownerId: number, postId: number): Promise<1> {
  return vkApi<1>("wall.restore", {
    owner_id: ownerId,
    post_id: postId,
  });
}

/**
 * Repost wall post
 */
export async function repost(
  objectId: string, // format: "wall-123_456" or "wall123_456"
  options: {
    message?: string;
    groupId?: number;
    markAsAds?: boolean;
    muteNotifications?: boolean;
  } = {}
): Promise<{
  success: 1;
  post_id: number;
  reposts_count: number;
  likes_count: number;
}> {
  const { message, groupId, markAsAds = false, muteNotifications = false } = options;

  return vkApi("wall.repost", {
    object: objectId,
    message,
    group_id: groupId,
    mark_as_ads: markAsAds ? 1 : 0,
    mute_notifications: muteNotifications ? 1 : 0,
  });
}

/**
 * Pin post on wall
 */
export async function pin(ownerId: number, postId: number): Promise<1> {
  return vkApi<1>("wall.pin", {
    owner_id: ownerId,
    post_id: postId,
  });
}

/**
 * Unpin post from wall
 */
export async function unpin(ownerId: number, postId: number): Promise<1> {
  return vkApi<1>("wall.unpin", {
    owner_id: ownerId,
    post_id: postId,
  });
}

/**
 * Get comments for wall post
 */
export async function getComments(options: GetCommentsOptions): Promise<{
  count: number;
  items: VKComment[];
  profiles?: VKUser[];
  groups?: VKGroup[];
  current_level_count?: number;
  can_post?: boolean;
  show_reply_button?: boolean;
  groups_can_post?: boolean;
}> {
  const {
    ownerId,
    postId,
    needLikes = true,
    startCommentId,
    offset = 0,
    count = 20,
    sort = "asc",
    previewLength = 0,
    extended = true,
    threadItemsCount = 10,
  } = options;

  return vkApi("wall.getComments", {
    owner_id: ownerId,
    post_id: postId,
    need_likes: needLikes ? 1 : 0,
    start_comment_id: startCommentId,
    offset,
    count,
    sort,
    preview_length: previewLength,
    extended: extended ? 1 : 0,
    thread_items_count: threadItemsCount,
    fields: "photo_50,photo_100",
  });
}

/**
 * Create comment on wall post
 */
export async function createComment(options: CreateCommentOptions): Promise<{
  comment_id: number;
  parents_stack?: number[];
}> {
  const { ownerId, postId, fromGroup, message, replyToComment, attachments, stickerId, guid } = options;

  return vkApi("wall.createComment", {
    owner_id: ownerId,
    post_id: postId,
    from_group: fromGroup,
    message,
    reply_to_comment: replyToComment,
    attachments: attachments?.join(","),
    sticker_id: stickerId,
    guid,
  });
}

/**
 * Edit wall comment
 */
export async function editComment(
  ownerId: number,
  commentId: number,
  options: { message?: string; attachments?: string[] } = {}
): Promise<1> {
  const { message, attachments } = options;

  return vkApi<1>("wall.editComment", {
    owner_id: ownerId,
    comment_id: commentId,
    message,
    attachments: attachments?.join(","),
  });
}

/**
 * Delete wall comment
 */
export async function deleteComment(ownerId: number, commentId: number): Promise<1> {
  return vkApi<1>("wall.deleteComment", {
    owner_id: ownerId,
    comment_id: commentId,
  });
}

/**
 * Restore deleted wall comment
 */
export async function restoreComment(ownerId: number, commentId: number): Promise<1> {
  return vkApi<1>("wall.restoreComment", {
    owner_id: ownerId,
    comment_id: commentId,
  });
}

/**
 * Report post as spam
 */
export async function reportPost(ownerId: number, postId: number, reason: 0 | 1 | 2 | 3 | 4 | 5 | 6): Promise<1> {
  // 0 - spam, 1 - child porn, 2 - extremism, 3 - violence, 4 - drugs, 5 - adult content, 6 - insult/abuse
  return vkApi<1>("wall.reportPost", {
    owner_id: ownerId,
    post_id: postId,
    reason,
  });
}

/**
 * Report comment as spam
 */
export async function reportComment(ownerId: number, commentId: number, reason: 0 | 1 | 2 | 3 | 4 | 5 | 6): Promise<1> {
  return vkApi<1>("wall.reportComment", {
    owner_id: ownerId,
    comment_id: commentId,
    reason,
  });
}

/**
 * Search posts on wall
 */
export async function search(
  ownerId: number,
  query: string,
  options: {
    ownersOnly?: boolean;
    count?: number;
    offset?: number;
    extended?: boolean;
  } = {}
): Promise<VKGetWallResponse> {
  const { ownersOnly = false, count = 20, offset = 0, extended = true } = options;

  return vkApi<VKGetWallResponse>("wall.search", {
    owner_id: ownerId,
    query,
    owners_only: ownersOnly ? 1 : 0,
    count,
    offset,
    extended: extended ? 1 : 0,
    fields: "photo_50,photo_100,verified",
  });
}

// ==========================================
// LIKES
// ==========================================

/**
 * Like a wall post
 */
export async function like(
  ownerId: number,
  itemId: number,
  type: "post" | "comment" | "photo" | "video" | "note" | "market" | "market_comment" = "post"
): Promise<{ likes: number }> {
  return vkApi("likes.add", {
    type,
    owner_id: ownerId,
    item_id: itemId,
  });
}

/**
 * Unlike a wall post
 */
export async function unlike(
  ownerId: number,
  itemId: number,
  type: "post" | "comment" | "photo" | "video" | "note" | "market" | "market_comment" = "post"
): Promise<{ likes: number }> {
  return vkApi("likes.delete", {
    type,
    owner_id: ownerId,
    item_id: itemId,
  });
}

/**
 * Check if item is liked
 */
export async function isLiked(
  ownerId: number,
  itemId: number,
  type: "post" | "comment" | "photo" | "video" | "note" | "market" | "market_comment" = "post",
  userId?: number
): Promise<{ liked: 0 | 1; copied: 0 | 1 }> {
  return vkApi("likes.isLiked", {
    type,
    owner_id: ownerId,
    item_id: itemId,
    user_id: userId,
  });
}

/**
 * Get list of users who liked item
 */
export async function getLikesList(
  ownerId: number,
  itemId: number,
  options: {
    type?: "post" | "comment" | "photo" | "video" | "note" | "market" | "market_comment";
    pageUrl?: string;
    filter?: "likes" | "copies";
    friendsOnly?: boolean;
    offset?: number;
    count?: number;
    skipOwn?: boolean;
  } = {}
): Promise<{ count: number; items: number[] }> {
  const { type = "post", pageUrl, filter, friendsOnly = false, offset = 0, count = 100, skipOwn = false } = options;

  return vkApi("likes.getList", {
    type,
    owner_id: ownerId,
    item_id: itemId,
    page_url: pageUrl,
    filter,
    friends_only: friendsOnly ? 1 : 0,
    offset,
    count,
    skip_own: skipOwn ? 1 : 0,
  });
}
