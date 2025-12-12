/**
 * usePost Hook
 * ============
 * Hook for individual post management
 */

import { useState, useCallback, useMemo } from "react";
import type { FeedItemWithAuthor } from "../types";
import { truncateText, formatPostDate, formatCount } from "../types";

interface UsePostOptions {
  post: FeedItemWithAuthor;
  maxTextLength?: number;
}

export function usePost({ post, maxTextLength = 300 }: UsePostOptions) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Process text
  const processedText = useMemo(() => {
    if (!post.text) return { text: "", truncated: false };
    if (isExpanded) return { text: post.text, truncated: false };
    return truncateText(post.text, maxTextLength);
  }, [post.text, maxTextLength, isExpanded]);

  // Toggle text expansion
  const toggleExpand = useCallback(() => {
    setIsExpanded((prev) => !prev);
  }, []);

  // Format date
  const formattedDate = useMemo(() => formatPostDate(post.date), [post.date]);

  // Format counts
  const counts = useMemo(
    () => ({
      likes: formatCount(post.likes?.count || 0),
      comments: formatCount(post.comments?.count || 0),
      reposts: formatCount(post.reposts?.count || 0),
      views: formatCount(post.views?.count || 0),
    }),
    [post.likes?.count, post.comments?.count, post.reposts?.count, post.views?.count]
  );

  // Check for media types
  const hasPhotos = useMemo(
    () => post.attachments?.some((a) => a.type === "photo") || false,
    [post.attachments]
  );

  const hasVideos = useMemo(
    () => post.attachments?.some((a) => a.type === "video") || false,
    [post.attachments]
  );

  const hasLinks = useMemo(
    () => post.attachments?.some((a) => a.type === "link") || false,
    [post.attachments]
  );

  const hasRepost = useMemo(
    () => post.copy_history && post.copy_history.length > 0,
    [post.copy_history]
  );

  return {
    processedText,
    isExpanded,
    toggleExpand,
    formattedDate,
    counts,
    hasPhotos,
    hasVideos,
    hasLinks,
    hasRepost,
  };
}
