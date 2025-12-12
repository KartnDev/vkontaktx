/**
 * VK Friends API
 * ==============
 *
 * Methods for working with VK friends.
 */

import { vkApi } from "./client";
import type { VKUser, VKGetFriendsResponse, VKFriendOnline, VKFriendRequest } from "./types";

/** User fields to request */
const USER_FIELDS = "photo_50,photo_100,photo_200,online,last_seen,status,city,domain";

export interface GetFriendsOptions {
  userId?: number;
  order?: "name" | "hints"; // hints - by rating
  listId?: number;
  count?: number;
  offset?: number;
  nameCase?: "nom" | "gen" | "dat" | "acc" | "ins" | "abl";
}

export interface GetOnlineOptions {
  userId?: number;
  listId?: number;
  onlineMobile?: boolean;
  order?: "name" | "hints";
  count?: number;
  offset?: number;
}

export interface SearchOptions {
  userId?: number;
  query: string;
  count?: number;
  offset?: number;
  nameCase?: "nom" | "gen" | "dat" | "acc" | "ins" | "abl";
}

/**
 * Get friends list
 */
export async function get(options: GetFriendsOptions = {}): Promise<VKGetFriendsResponse> {
  const { userId, order = "hints", listId, count = 50, offset = 0, nameCase = "nom" } = options;

  return vkApi<VKGetFriendsResponse>("friends.get", {
    user_id: userId,
    order,
    list_id: listId,
    count,
    offset,
    fields: USER_FIELDS,
    name_case: nameCase,
  });
}

/**
 * Get online friends
 */
export async function getOnline(options: GetOnlineOptions = {}): Promise<VKFriendOnline> {
  const { userId, listId, onlineMobile = true, order, count, offset } = options;

  return vkApi<VKFriendOnline>("friends.getOnline", {
    user_id: userId,
    list_id: listId,
    online_mobile: onlineMobile ? 1 : 0,
    order,
    count,
    offset,
  });
}

/**
 * Get detailed info about online friends
 */
export async function getOnlineExtended(options: GetOnlineOptions = {}): Promise<{
  online: VKUser[];
  online_mobile: VKUser[];
}> {
  const online = await getOnline(options);

  if (online.online.length === 0 && online.online_mobile.length === 0) {
    return { online: [], online_mobile: [] };
  }

  // Get user details for online friends
  const allIds = [...new Set([...online.online, ...online.online_mobile])];

  if (allIds.length === 0) {
    return { online: [], online_mobile: [] };
  }

  const users = await vkApi<VKUser[]>("users.get", {
    user_ids: allIds.join(","),
    fields: USER_FIELDS,
  });

  const userMap = new Map(users.map((u) => [u.id, u]));

  return {
    online: online.online.map((id) => userMap.get(id)).filter(Boolean) as VKUser[],
    online_mobile: online.online_mobile.map((id) => userMap.get(id)).filter(Boolean) as VKUser[],
  };
}

/**
 * Search friends by query
 */
export async function search(options: SearchOptions): Promise<VKGetFriendsResponse> {
  const { userId, query, count = 20, offset = 0, nameCase = "nom" } = options;

  return vkApi<VKGetFriendsResponse>("friends.search", {
    user_id: userId,
    q: query,
    count,
    offset,
    fields: USER_FIELDS,
    name_case: nameCase,
  });
}

/**
 * Get incoming friend requests
 */
export async function getRequests(
  options: {
    offset?: number;
    count?: number;
    extended?: boolean;
    needMutual?: boolean;
    out?: boolean; // true - outgoing requests, false - incoming
    sort?: 0 | 1 | 2; // 0 - by date, 1 - by mutual friends, 2 - by mutual friends count
    suggested?: boolean;
  } = {}
): Promise<{ count: number; items: VKFriendRequest[] | number[] }> {
  const { offset = 0, count = 20, extended = true, needMutual = true, out = false, sort = 0, suggested = false } = options;

  return vkApi("friends.getRequests", {
    offset,
    count,
    extended: extended ? 1 : 0,
    need_mutual: needMutual ? 1 : 0,
    out: out ? 1 : 0,
    sort,
    suggested: suggested ? 1 : 0,
  });
}

/**
 * Add friend
 */
export async function add(
  userId: number,
  options: { text?: string; follow?: boolean } = {}
): Promise<1 | 2 | 4> {
  // 1 - request sent, 2 - request from user approved, 4 - re-request sent
  const { text, follow = false } = options;

  return vkApi<1 | 2 | 4>("friends.add", {
    user_id: userId,
    text,
    follow: follow ? 1 : 0,
  });
}

/**
 * Remove friend
 */
export async function remove(userId: number): Promise<{
  success: 1;
  friend_deleted?: 1;
  out_request_deleted?: 1;
  in_request_deleted?: 1;
  suggestion_deleted?: 1;
}> {
  return vkApi("friends.delete", {
    user_id: userId,
  });
}

/**
 * Get friend lists (labels/categories)
 */
export async function getLists(
  options: { userId?: number; returnSystem?: boolean } = {}
): Promise<{ count: number; items: Array<{ id: number; name: string }> }> {
  const { userId, returnSystem = false } = options;

  return vkApi("friends.getLists", {
    user_id: userId,
    return_system: returnSystem ? 1 : 0,
  });
}

/**
 * Create friend list
 */
export async function addList(name: string, userIds?: number[]): Promise<{ list_id: number }> {
  return vkApi("friends.addList", {
    name,
    user_ids: userIds?.join(","),
  });
}

/**
 * Edit friend list
 */
export async function editList(
  listId: number,
  options: {
    name?: string;
    userIds?: number[];
    addUserIds?: number[];
    deleteUserIds?: number[];
  } = {}
): Promise<1> {
  const { name, userIds, addUserIds, deleteUserIds } = options;

  return vkApi<1>("friends.editList", {
    list_id: listId,
    name,
    user_ids: userIds?.join(","),
    add_user_ids: addUserIds?.join(","),
    delete_user_ids: deleteUserIds?.join(","),
  });
}

/**
 * Delete friend list
 */
export async function deleteList(listId: number): Promise<1> {
  return vkApi<1>("friends.deleteList", {
    list_id: listId,
  });
}

/**
 * Check friendship status with multiple users
 */
export async function areFriends(
  userIds: number[]
): Promise<
  Array<{
    user_id: number;
    friend_status: 0 | 1 | 2 | 3; // 0 - not friend, 1 - request sent, 2 - incoming request, 3 - friend
    request_message?: string;
    read_state?: 0 | 1;
    sign?: string;
  }>
> {
  return vkApi("friends.areFriends", {
    user_ids: userIds.join(","),
    need_sign: 0,
  });
}

/**
 * Get mutual friends with user
 */
export async function getMutual(
  targetUid: number,
  options: {
    sourceUid?: number;
    order?: "name" | "random";
    count?: number;
    offset?: number;
  } = {}
): Promise<number[]> {
  const { sourceUid, order, count, offset } = options;

  return vkApi<number[]>("friends.getMutual", {
    target_uid: targetUid,
    source_uid: sourceUid,
    order,
    count,
    offset,
  });
}

/**
 * Get recent friends (last added)
 */
export async function getRecent(count: number = 20): Promise<number[]> {
  return vkApi<number[]>("friends.getRecent", {
    count,
  });
}

/**
 * Get suggested friends
 */
export async function getSuggestions(
  options: {
    filter?: "mutual" | "contacts" | "mutual_contacts";
    count?: number;
    offset?: number;
    nameCase?: "nom" | "gen" | "dat" | "acc" | "ins" | "abl";
  } = {}
): Promise<{ count: number; items: VKUser[] }> {
  const { filter, count = 20, offset = 0, nameCase = "nom" } = options;

  return vkApi("friends.getSuggestions", {
    filter,
    count,
    offset,
    fields: USER_FIELDS,
    name_case: nameCase,
  });
}

/**
 * Get friends by phone numbers
 * Note: Requires phone numbers to be in E.164 format
 */
export async function getByPhones(
  phones: string[]
): Promise<
  Array<{
    phone: string;
    user_id: number;
  }>
> {
  return vkApi("friends.getByPhones", {
    phones: phones.join(","),
    fields: USER_FIELDS,
  });
}
