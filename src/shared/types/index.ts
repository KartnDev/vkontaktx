/**
 * SHARED TYPES
 * ============
 *
 * Common TypeScript types used across the application.
 */

// VK User
export interface VKUser {
  id: number;
  first_name: string;
  last_name: string;
  photo_50?: string;
  photo_100?: string;
  photo_200?: string;
  online?: number;
  online_mobile?: number;
  last_seen?: {
    time: number;
    platform: number;
  };
}

// VK Message
export interface VKMessage {
  id: number;
  date: number;
  peer_id: number;
  from_id: number;
  text: string;
  random_id: number;
  attachments: VKAttachment[];
  out: 0 | 1;
  read_state: 0 | 1;
}

// VK Wall Post (for attachments)
export interface VKWall {
  id: number;
  owner_id: number;
  from_id: number;
  date: number;
  text: string;
  attachments?: VKAttachment[];
  likes?: {
    count: number;
    user_likes: 0 | 1;
  };
  reposts?: {
    count: number;
  };
  views?: {
    count: number;
  };
}

// VK Attachment (simplified)
export interface VKAttachment {
  type: "photo" | "video" | "audio" | "doc" | "sticker" | "link" | "wall" | "wall_reply" | "gift" | "market" | "poll";
  photo?: VKPhoto;
  video?: VKVideo;
  audio?: VKAudio;
  doc?: VKDoc;
  sticker?: VKSticker;
  link?: VKLink;
  wall?: VKWall;
  wall_reply?: VKWall;
  gift?: VKGift;
}

// VK Gift
export interface VKGift {
  id: number;
  thumb_256?: string;
  thumb_96?: string;
  thumb_48?: string;
}

export interface VKPhoto {
  id: number;
  owner_id: number;
  sizes: Array<{
    type: string;
    url: string;
    width: number;
    height: number;
  }>;
}

export interface VKVideo {
  id: number;
  owner_id: number;
  title: string;
  duration: number;
  image: Array<{
    url: string;
    width: number;
    height: number;
  }>;
}

export interface VKAudio {
  id: number;
  owner_id: number;
  artist: string;
  title: string;
  duration: number;
  url: string;
}

export interface VKDoc {
  id: number;
  owner_id: number;
  title: string;
  size: number;
  ext: string;
  url: string;
}

export interface VKSticker {
  product_id: number;
  sticker_id: number;
  images: Array<{
    url: string;
    width: number;
    height: number;
  }>;
}

export interface VKLink {
  url: string;
  title: string;
  caption?: string;
  description?: string;
}

// VK Conversation
export interface VKConversation {
  peer: {
    id: number;
    type: "user" | "chat" | "group";
    local_id: number;
  };
  last_message_id: number;
  unread_count?: number;
  last_message?: VKMessage;
}

// VK Post
export interface VKPost {
  id: number;
  owner_id: number;
  from_id: number;
  date: number;
  text: string;
  attachments?: VKAttachment[];
  likes?: {
    count: number;
    user_likes: 0 | 1;
  };
  comments?: {
    count: number;
  };
  reposts?: {
    count: number;
  };
  views?: {
    count: number;
  };
}
