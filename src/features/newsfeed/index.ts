/**
 * NEWSFEED FEATURE MODULE
 * =======================
 *
 * This module handles VK newsfeed functionality:
 * - News posts (from friends, groups, recommendations)
 * - Post rendering (text, photos, videos, reposts)
 * - Like/comment/share actions
 * - Infinite scroll
 * - Post creation
 * - Stories (optional)
 *
 * Structure:
 * - components/  - UI components (PostCard, NewsFeed, PostMedia, etc.)
 * - hooks/       - Custom hooks (useFeed, usePosts, useLike)
 * - api/         - VK Wall/Newsfeed API calls
 * - store/       - Feed state (Zustand)
 * - types/       - TypeScript types
 */

// Components
export { Newsfeed } from "./components/Newsfeed";
export { PostCard } from "./components/PostCard";
export { PostHeader } from "./components/PostHeader";
export { PostContent } from "./components/PostContent";
export { PostMedia } from "./components/PostMedia";
export { PostActions } from "./components/PostActions";
export { PhotoGallery } from "./components/PhotoGallery";
export { VideoPreview } from "./components/VideoPreview";

// Hooks
export { useFeed } from "./hooks/useFeed";
export { useLike } from "./hooks/useLike";
export { usePost } from "./hooks/usePost";

// Store
export { useFeedStore } from "./store/feedStore";

// API
export { feedApi } from "./api/feedApi";

// Types
export type {
  FeedPost,
  FeedItemWithAuthor,
  NewsfeedResponse,
  VKGroup,
} from "./types";
export {
  formatPostDate,
  formatCount,
  truncateText,
  getBestPhotoSize,
} from "./types";
