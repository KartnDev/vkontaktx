/**
 * useFeed Hook
 * ============
 * Hook for managing feed with infinite scroll
 */

import { useEffect, useCallback } from "react";
import { useInView } from "react-intersection-observer";
import { useFeedStore } from "../store/feedStore";

export function useFeed() {
  const {
    posts,
    isLoading,
    isLoadingMore,
    isRefreshing,
    hasMore,
    error,
    fetchFeed,
    loadMore,
    refresh,
  } = useFeedStore();

  // Intersection observer for infinite scroll
  const { ref: loadMoreRef, inView } = useInView({
    threshold: 0,
    rootMargin: "400px",
  });

  // Initial fetch
  useEffect(() => {
    fetchFeed();
  }, [fetchFeed]);

  // Load more when scrolled to bottom
  useEffect(() => {
    if (inView && hasMore && !isLoadingMore && !isLoading) {
      loadMore();
    }
  }, [inView, hasMore, isLoadingMore, isLoading, loadMore]);

  // Refresh handler
  const handleRefresh = useCallback(async () => {
    await refresh();
  }, [refresh]);

  return {
    posts,
    isLoading,
    isLoadingMore,
    isRefreshing,
    hasMore,
    error,
    loadMoreRef,
    refresh: handleRefresh,
  };
}
