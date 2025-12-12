/**
 * Newsfeed Types
 * ==============
 * Types specific to the newsfeed feature
 */

import type { VKAttachment, VKUser } from "@/shared/types";

// Re-export used types for convenience
export type { VKPhoto, VKVideo, VKLink, VKAttachment } from "@/shared/types";

// VK Group (community)
export interface VKGroup {
  id: number;
  name: string;
  screen_name: string;
  photo_50?: string;
  photo_100?: string;
  photo_200?: string;
  type: "group" | "page" | "event";
}

// Extended post with copy_history for reposts
export interface FeedPost {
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
    can_post?: 0 | 1;
  };
  reposts?: {
    count: number;
    user_reposted?: 0 | 1;
  };
  views?: {
    count: number;
  };
  // Repost (original post)
  copy_history?: FeedPost[];
  // Source info
  source_id?: number;
  post_source?: {
    type: string;
    platform?: string;
  };
  // Post type
  post_type?: "post" | "copy" | "reply" | "postpone" | "suggest";
  // Marked as ads
  marked_as_ads?: 0 | 1;
  // Is pinned
  is_pinned?: 0 | 1;
}

// Newsfeed API response
export interface NewsfeedResponse {
  items: FeedPost[];
  profiles: VKUser[];
  groups: VKGroup[];
  next_from?: string;
}

// Feed item with resolved author info
export interface FeedItemWithAuthor extends FeedPost {
  author: {
    id: number;
    name: string;
    photo: string;
    isGroup: boolean;
  };
}

// Photo size type
export interface PhotoSize {
  type: string;
  url: string;
  width: number;
  height: number;
}

// Helper to get best photo size
export function getBestPhotoSize(
  sizes: PhotoSize[],
  preferredWidth: number = 600
): PhotoSize | undefined {
  if (!sizes || sizes.length === 0) return undefined;

  // Sort by width and find the best match
  const sorted = [...sizes].sort((a, b) => a.width - b.width);

  // Find the smallest size that is >= preferredWidth
  const best = sorted.find((s) => s.width >= preferredWidth);

  // If none found, return the largest available
  return best || sorted[sorted.length - 1];
}

// Helper to format date
export function formatPostDate(timestamp: number): string {
  const date = new Date(timestamp * 1000);
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

// Helper to truncate text
export function truncateText(text: string, maxLength: number = 300): { text: string; truncated: boolean } {
  if (text.length <= maxLength) {
    return { text, truncated: false };
  }

  // Find the last space before maxLength
  const lastSpace = text.lastIndexOf(" ", maxLength);
  const cutoff = lastSpace > maxLength * 0.7 ? lastSpace : maxLength;

  return {
    text: text.slice(0, cutoff) + "...",
    truncated: true,
  };
}

// Format number with k/m suffix
export function formatCount(count: number): string {
  if (count >= 1000000) {
    return (count / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
  }
  if (count >= 1000) {
    return (count / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  }
  return count.toString();
}
