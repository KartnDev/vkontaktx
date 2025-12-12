/**
 * VK Messages API
 * ===============
 *
 * Methods for working with VK messages and conversations.
 */

import { vkApi } from "./client";
import type {
  VKGetConversationsResponse,
  VKGetHistoryResponse,
  VKMessage,
  VKConversation,
  VKUser,
  VKGroup,
  VKLongPollServer,
} from "./types";

/** Default fields for users in conversations */
const USER_FIELDS = "photo_50,photo_100,online,last_seen";
const GROUP_FIELDS = "photo_50,photo_100";

export interface GetConversationsOptions {
  offset?: number;
  count?: number;
  filter?: "all" | "unread" | "important" | "unanswered";
  startMessageId?: number;
}

export interface GetHistoryOptions {
  offset?: number;
  count?: number;
  startMessageId?: number;
  rev?: boolean; // 1 - chronological, 0 - reverse chronological
}

export interface SendMessageOptions {
  message?: string;
  randomId?: number;
  attachment?: string; // photo123_456,video123_456
  stickerId?: number;
  replyTo?: number;
  forwardMessages?: number[];
  keyboard?: object;
  dontParseLinks?: boolean;
}

/**
 * Get list of conversations (dialogs)
 */
export async function getConversations(
  options: GetConversationsOptions = {}
): Promise<VKGetConversationsResponse> {
  const { offset = 0, count = 20, filter = "all", startMessageId } = options;

  return vkApi<VKGetConversationsResponse>("messages.getConversations", {
    offset,
    count,
    filter,
    start_message_id: startMessageId,
    extended: 1,
    fields: `${USER_FIELDS},${GROUP_FIELDS}`,
  });
}

/**
 * Get message history for a conversation
 */
export async function getHistory(
  peerId: number,
  options: GetHistoryOptions = {}
): Promise<VKGetHistoryResponse> {
  const { offset = 0, count = 20, startMessageId, rev = false } = options;

  return vkApi<VKGetHistoryResponse>("messages.getHistory", {
    peer_id: peerId,
    offset,
    count,
    start_message_id: startMessageId,
    rev: rev ? 1 : 0,
    extended: 1,
    fields: USER_FIELDS,
  });
}

/**
 * Get messages by their IDs
 */
export async function getById(
  messageIds: number[],
  options: { previewLength?: number } = {}
): Promise<{ count: number; items: VKMessage[] }> {
  const { previewLength = 0 } = options;

  return vkApi("messages.getById", {
    message_ids: messageIds.join(","),
    preview_length: previewLength,
    extended: 1,
    fields: USER_FIELDS,
  });
}

/**
 * Send a message
 */
export async function send(
  peerId: number,
  options: SendMessageOptions = {}
): Promise<number> {
  const {
    message,
    randomId = Math.floor(Math.random() * 1000000000),
    attachment,
    stickerId,
    replyTo,
    forwardMessages,
    keyboard,
    dontParseLinks,
  } = options;

  return vkApi<number>("messages.send", {
    peer_id: peerId,
    message,
    random_id: randomId,
    attachment,
    sticker_id: stickerId,
    reply_to: replyTo,
    forward_messages: forwardMessages?.join(","),
    keyboard: keyboard ? JSON.stringify(keyboard) : undefined,
    dont_parse_links: dontParseLinks ? 1 : undefined,
  });
}

/**
 * Edit a message
 */
export async function edit(
  peerId: number,
  messageId: number,
  options: {
    message?: string;
    attachment?: string;
    keepForwardMessages?: boolean;
    keepSnippets?: boolean;
    dontParseLinks?: boolean;
  } = {}
): Promise<1> {
  const { message, attachment, keepForwardMessages = true, keepSnippets = true, dontParseLinks } = options;

  return vkApi<1>("messages.edit", {
    peer_id: peerId,
    message_id: messageId,
    message,
    attachment,
    keep_forward_messages: keepForwardMessages ? 1 : 0,
    keep_snippets: keepSnippets ? 1 : 0,
    dont_parse_links: dontParseLinks ? 1 : undefined,
  });
}

/**
 * Delete messages
 */
export async function deleteMessages(
  messageIds: number[],
  options: {
    spam?: boolean;
    deleteForAll?: boolean;
  } = {}
): Promise<Record<number, 1>> {
  const { spam = false, deleteForAll = false } = options;

  return vkApi("messages.delete", {
    message_ids: messageIds.join(","),
    spam: spam ? 1 : 0,
    delete_for_all: deleteForAll ? 1 : 0,
  });
}

/**
 * Mark messages as read
 */
export async function markAsRead(
  peerId: number,
  options: {
    startMessageId?: number;
    markConversationAsRead?: boolean;
  } = {}
): Promise<1> {
  const { startMessageId, markConversationAsRead = true } = options;

  return vkApi<1>("messages.markAsRead", {
    peer_id: peerId,
    start_message_id: startMessageId,
    mark_conversation_as_read: markConversationAsRead ? 1 : 0,
  });
}

/**
 * Mark conversation as important/unimportant
 */
export async function markAsImportant(
  messageIds: number[],
  important: boolean = true
): Promise<number[]> {
  return vkApi<number[]>("messages.markAsImportant", {
    message_ids: messageIds.join(","),
    important: important ? 1 : 0,
  });
}

/**
 * Pin a message in conversation
 */
export async function pin(
  peerId: number,
  messageId: number
): Promise<VKMessage> {
  return vkApi<VKMessage>("messages.pin", {
    peer_id: peerId,
    message_id: messageId,
  });
}

/**
 * Unpin a message in conversation
 */
export async function unpin(peerId: number): Promise<1> {
  return vkApi<1>("messages.unpin", {
    peer_id: peerId,
  });
}

/**
 * Search messages
 */
export async function search(
  query: string,
  options: {
    peerId?: number;
    date?: number; // Unix timestamp
    previewLength?: number;
    offset?: number;
    count?: number;
  } = {}
): Promise<{ count: number; items: VKMessage[]; profiles?: VKUser[]; groups?: VKGroup[] }> {
  const { peerId, date, previewLength = 0, offset = 0, count = 20 } = options;

  return vkApi("messages.search", {
    q: query,
    peer_id: peerId,
    date,
    preview_length: previewLength,
    offset,
    count,
    extended: 1,
    fields: USER_FIELDS,
  });
}

/**
 * Get conversation by peer ID
 */
export async function getConversationById(
  peerIds: number[]
): Promise<{ count: number; items: VKConversation[]; profiles?: VKUser[]; groups?: VKGroup[] }> {
  return vkApi("messages.getConversationsById", {
    peer_ids: peerIds.join(","),
    extended: 1,
    fields: `${USER_FIELDS},${GROUP_FIELDS}`,
  });
}

/**
 * Get Long Poll server for real-time updates
 */
export async function getLongPollServer(
  options: {
    needPts?: boolean;
    groupId?: number;
    lpVersion?: number;
  } = {}
): Promise<VKLongPollServer> {
  const { needPts = false, groupId, lpVersion = 3 } = options;

  return vkApi<VKLongPollServer>("messages.getLongPollServer", {
    need_pts: needPts ? 1 : 0,
    group_id: groupId,
    lp_version: lpVersion,
  });
}

/**
 * Set typing status in conversation
 */
export async function setActivity(
  peerId: number,
  type: "typing" | "audiomessage" = "typing"
): Promise<1> {
  return vkApi<1>("messages.setActivity", {
    peer_id: peerId,
    type,
  });
}

/**
 * Create a group chat
 */
export async function createChat(
  userIds: number[],
  title: string
): Promise<number> {
  return vkApi<number>("messages.createChat", {
    user_ids: userIds.join(","),
    title,
  });
}

/**
 * Edit chat title
 */
export async function editChat(
  chatId: number,
  title: string
): Promise<1> {
  return vkApi<1>("messages.editChat", {
    chat_id: chatId,
    title,
  });
}

/**
 * Get chat users
 */
export async function getChatUsers(
  chatId: number,
  options: { offset?: number; count?: number } = {}
): Promise<{ count: number; items: VKUser[] }> {
  const { offset = 0, count = 20 } = options;

  return vkApi("messages.getChat", {
    chat_id: chatId,
    offset,
    count,
    extended: 1,
    fields: USER_FIELDS,
  });
}

/**
 * Add user to chat
 */
export async function addChatUser(
  chatId: number,
  userId: number,
  options: { visibleMessagesCount?: number } = {}
): Promise<1> {
  const { visibleMessagesCount } = options;

  return vkApi<1>("messages.addChatUser", {
    chat_id: chatId,
    user_id: userId,
    visible_messages_count: visibleMessagesCount,
  });
}

/**
 * Remove user from chat (or leave chat)
 */
export async function removeChatUser(
  chatId: number,
  memberId: number
): Promise<1> {
  return vkApi<1>("messages.removeChatUser", {
    chat_id: chatId,
    member_id: memberId,
  });
}

/**
 * Get unread conversations count
 */
export async function getUnreadCount(): Promise<number> {
  const response = await getConversations({ count: 0 });
  return response.unread_count || 0;
}

/**
 * Delete conversation
 */
export async function deleteConversation(
  peerId: number
): Promise<{ last_deleted_id: number }> {
  return vkApi("messages.deleteConversation", {
    peer_id: peerId,
  });
}
