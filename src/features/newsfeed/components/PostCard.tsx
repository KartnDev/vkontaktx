/**
 * PostCard Component
 * ==================
 * Complete post card with header, content, media, and actions
 */

import { Card } from "@/components/ui/card";
import { PostHeader } from "./PostHeader";
import { PostContent } from "./PostContent";
import { PostMedia } from "./PostMedia";
import { PostActions } from "./PostActions";
import { usePost } from "../hooks/usePost";
import type { FeedItemWithAuthor } from "../types";
import { cn } from "@/lib/utils";

interface PostCardProps {
  post: FeedItemWithAuthor;
  isRepost?: boolean;
}

export function PostCard({ post, isRepost = false }: PostCardProps) {
  const {
    processedText,
    isExpanded,
    toggleExpand,
    formattedDate,
    counts,
    hasRepost,
  } = usePost({ post });

  // Get the reposted post if exists
  const repostedPost = hasRepost ? post.copy_history?.[0] : null;

  return (
    <Card
      className={cn(
        "overflow-hidden py-0 gap-0",
        isRepost && "border-l-2 border-l-primary/30 shadow-none rounded-none"
      )}
    >
      {/* Post header */}
      <PostHeader
        author={post.author}
        date={formattedDate}
        postId={post.id}
        ownerId={post.owner_id}
      />

      {/* Post text */}
      <PostContent
        text={processedText.text}
        truncated={processedText.truncated}
        isExpanded={isExpanded}
        onToggleExpand={toggleExpand}
      />

      {/* Post media */}
      <PostMedia attachments={post.attachments} />

      {/* Repost (nested post) */}
      {repostedPost && (
        <div className="mx-4 my-2">
          <RepostCard post={repostedPost as FeedItemWithAuthor} />
        </div>
      )}

      {/* Post actions - only for main posts */}
      {!isRepost && (
        <PostActions
          postId={post.id}
          ownerId={post.owner_id}
          likes={post.likes?.count || 0}
          userLikes={post.likes?.user_likes || 0}
          comments={post.comments?.count || 0}
          reposts={post.reposts?.count || 0}
          views={post.views?.count}
          formattedLikes={counts.likes}
          formattedComments={counts.comments}
          formattedReposts={counts.reposts}
          formattedViews={counts.views}
        />
      )}
    </Card>
  );
}

// Simplified repost card (nested)
function RepostCard({ post }: { post: FeedItemWithAuthor }) {
  const { processedText, isExpanded, toggleExpand, formattedDate } = usePost({
    post,
    maxTextLength: 200,
  });

  return (
    <div className="border border-border rounded-lg overflow-hidden bg-muted/30">
      {/* Repost header */}
      <PostHeader
        author={post.author}
        date={formattedDate}
        postId={post.id}
        ownerId={post.owner_id}
      />

      {/* Repost text */}
      <PostContent
        text={processedText.text}
        truncated={processedText.truncated}
        isExpanded={isExpanded}
        onToggleExpand={toggleExpand}
      />

      {/* Repost media */}
      <PostMedia attachments={post.attachments} />
    </div>
  );
}
