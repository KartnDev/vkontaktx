/**
 * VK Messages API
 * ================
 * API functions for VK messaging.
 */

import { vkApi } from "@/shared/api/vk/client";
import type {
  GetConversationsResponse,
  GetHistoryResponse,
  SendMessageResponse,
  VKMessage,
} from "../types";

/**
 * Get list of conversations
 */
export async function getConversations(
  offset = 0,
  count = 20
): Promise<GetConversationsResponse> {
  return vkApi<GetConversationsResponse>("messages.getConversations", {
    offset,
    count,
    extended: 1,
    fields: "photo_100,photo_200,online,last_seen",
  });
}

/**
 * Get message history for a conversation
 */
export async function getHistory(
  peerId: number,
  offset = 0,
  count = 50
): Promise<GetHistoryResponse> {
  return vkApi<GetHistoryResponse>("messages.getHistory", {
    peer_id: peerId,
    offset,
    count,
    extended: 1,
    fields: "photo_100,photo_200,online",
  });
}

/**
 * Send a text message
 */
export async function sendMessage(
  peerId: number,
  message: string,
  options?: {
    attachment?: string;
    replyTo?: number;
    forwardMessages?: number[];
    stickerId?: number;
  }
): Promise<SendMessageResponse> {
  const params: Record<string, string | number | boolean> = {
    peer_id: peerId,
    message,
    random_id: Date.now() + Math.floor(Math.random() * 1000000),
  };

  if (options?.attachment) {
    params.attachment = options.attachment;
  }

  if (options?.replyTo) {
    params.reply_to = options.replyTo;
  }

  if (options?.forwardMessages?.length) {
    params.forward_messages = options.forwardMessages.join(",");
  }

  if (options?.stickerId) {
    params.sticker_id = options.stickerId;
  }

  return vkApi<SendMessageResponse>("messages.send", params);
}

/**
 * Mark messages as read
 */
export async function markAsRead(
  peerId: number,
  startMessageId?: number
): Promise<number> {
  const params: Record<string, string | number | boolean> = {
    peer_id: peerId,
  };

  if (startMessageId) {
    params.start_message_id = startMessageId;
  }

  return vkApi<number>("messages.markAsRead", params);
}

/**
 * Set typing activity
 */
export async function setActivity(
  peerId: number,
  type: "typing" = "typing"
): Promise<number> {
  return vkApi<number>("messages.setActivity", {
    peer_id: peerId,
    type,
  });
}

/**
 * Search conversations
 */
export async function searchConversations(
  query: string,
  count = 20
): Promise<GetConversationsResponse> {
  return vkApi<GetConversationsResponse>("messages.searchConversations", {
    q: query,
    count,
    extended: 1,
    fields: "photo_100,photo_200,online,last_seen",
  });
}

/**
 * Get conversation by id
 */
export async function getConversationById(
  peerIds: number[]
): Promise<GetConversationsResponse> {
  return vkApi<GetConversationsResponse>("messages.getConversationsById", {
    peer_ids: peerIds.join(","),
    extended: 1,
    fields: "photo_100,photo_200,online,last_seen",
  });
}

/**
 * Get messages by id
 */
export async function getMessagesById(
  messageIds: number[]
): Promise<{ count: number; items: VKMessage[] }> {
  return vkApi<{ count: number; items: VKMessage[] }>("messages.getById", {
    message_ids: messageIds.join(","),
  });
}

/**
 * Delete message
 */
export async function deleteMessage(
  messageIds: number[],
  deleteForAll = false
): Promise<Record<number, number>> {
  return vkApi<Record<number, number>>("messages.delete", {
    message_ids: messageIds.join(","),
    delete_for_all: deleteForAll ? 1 : 0,
  });
}

/**
 * Edit message
 */
export async function editMessage(
  peerId: number,
  messageId: number,
  message: string
): Promise<number> {
  return vkApi<number>("messages.edit", {
    peer_id: peerId,
    message_id: messageId,
    message,
  });
}

/**
 * Get long poll server
 */
export async function getLongPollServer(): Promise<{
  key: string;
  server: string;
  ts: number;
}> {
  return vkApi<{ key: string; server: string; ts: number }>(
    "messages.getLongPollServer",
    {
      lp_version: 3,
      need_pts: 1,
    }
  );
}

/**
 * Get long poll history
 */
export async function getLongPollHistory(
  ts: number,
  pts: number
): Promise<{
  history: Array<unknown[]>;
  messages: { count: number; items: VKMessage[] };
  profiles?: Array<{ id: number; first_name: string; last_name: string }>;
  new_pts: number;
}> {
  return vkApi<{
    history: Array<unknown[]>;
    messages: { count: number; items: VKMessage[] };
    profiles?: Array<{ id: number; first_name: string; last_name: string }>;
    new_pts: number;
  }>("messages.getLongPollHistory", {
    ts,
    pts,
    lp_version: 3,
    fields: "photo_100,photo_200,online",
  });
}
