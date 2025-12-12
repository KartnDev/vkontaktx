/**
 * Newsfeed - Main news feed component with infinite scroll
 */

import { useFeed } from "../hooks/useFeed";
import { PostCard } from "./PostCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { RefreshCw, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

// Loading skeleton for posts
function PostSkeleton() {
  return (
    <div className="bg-card rounded-xl border p-4 space-y-4">
      {/* Header skeleton */}
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
      {/* Content skeleton */}
      <div className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
      {/* Media skeleton */}
      <Skeleton className="h-64 w-full rounded-lg" />
      {/* Actions skeleton */}
      <div className="flex gap-4">
        <Skeleton className="h-8 w-16" />
        <Skeleton className="h-8 w-16" />
        <Skeleton className="h-8 w-16" />
      </div>
    </div>
  );
}

// Error state component
function FeedError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <AlertCircle className="size-12 text-destructive mb-4" />
      <h3 className="text-lg font-medium text-foreground mb-2">
        Failed to load feed
      </h3>
      <p className="text-muted-foreground mb-4 max-w-md">{message}</p>
      <Button onClick={onRetry} variant="outline" className="gap-2">
        <RefreshCw className="size-4" />
        Try again
      </Button>
    </div>
  );
}

// Empty state component
function EmptyFeed() {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="size-16 rounded-full bg-muted flex items-center justify-center mb-4">
        <span className="text-3xl">📰</span>
      </div>
      <h3 className="text-lg font-medium text-foreground mb-2">
        No posts yet
      </h3>
      <p className="text-muted-foreground max-w-md">
        Your news feed is empty. Follow some friends or communities to see their
        posts here.
      </p>
    </div>
  );
}

export function Newsfeed() {
  const {
    posts,
    isLoading,
    isLoadingMore,
    isRefreshing,
    hasMore,
    error,
    loadMoreRef,
    refresh,
  } = useFeed();

  // Initial loading state
  if (isLoading && posts.length === 0) {
    return (
      <div className="max-w-[640px] mx-auto p-4 space-y-4">
        {[1, 2, 3].map((i) => (
          <PostSkeleton key={i} />
        ))}
      </div>
    );
  }

  // Error state
  if (error && posts.length === 0) {
    return (
      <div className="max-w-[640px] mx-auto p-4">
        <FeedError message={error} onRetry={refresh} />
      </div>
    );
  }

  // Empty state
  if (!isLoading && posts.length === 0) {
    return (
      <div className="max-w-[640px] mx-auto p-4">
        <EmptyFeed />
      </div>
    );
  }

  return (
    <div className="max-w-[640px] mx-auto p-4">
      {/* Refresh button */}
      <div className="flex justify-center mb-4">
        <Button
          variant="outline"
          size="sm"
          onClick={refresh}
          disabled={isRefreshing}
          className={cn("gap-2", isRefreshing && "opacity-70")}
        >
          <RefreshCw
            className={cn("size-4", isRefreshing && "animate-spin")}
          />
          {isRefreshing ? "Refreshing..." : "Refresh feed"}
        </Button>
      </div>

      {/* Posts */}
      <div className="space-y-4">
        {posts.map((post) => (
          <PostCard key={`${post.source_id || post.owner_id}_${post.id}`} post={post} />
        ))}
      </div>

      {/* Load more trigger */}
      {hasMore && (
        <div ref={loadMoreRef} className="py-8 flex justify-center">
          {isLoadingMore ? (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="size-5 animate-spin" />
              <span>Loading more...</span>
            </div>
          ) : (
            <div className="h-4" /> // Invisible trigger element
          )}
        </div>
      )}

      {/* End of feed */}
      {!hasMore && posts.length > 0 && (
        <div className="py-8 text-center text-muted-foreground">
          You've reached the end of your feed
        </div>
      )}
    </div>
  );
}
