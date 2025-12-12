/**
 * useLike Hook
 * ============
 * Hook for managing post likes with optimistic updates
 */

import { useState, useCallback } from "react";
import { useFeedStore } from "../store/feedStore";

interface UseLikeOptions {
  postId: number;
  ownerId: number;
  initialLikes?: number;
  initialUserLikes?: 0 | 1;
}

export function useLike({
  postId,
  ownerId,
  initialLikes = 0,
  initialUserLikes = 0,
}: UseLikeOptions) {
  const toggleLike = useFeedStore((state) => state.toggleLike);
  const [isAnimating, setIsAnimating] = useState(false);

  const handleLike = useCallback(async () => {
    // Trigger animation
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 300);

    // Toggle like in store
    await toggleLike(postId, ownerId);
  }, [toggleLike, postId, ownerId]);

  return {
    handleLike,
    isAnimating,
    likesCount: initialLikes,
    isLiked: initialUserLikes === 1,
  };
}
