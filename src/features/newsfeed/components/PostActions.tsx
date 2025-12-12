/**
 * PostActions Component
 * =====================
 * Like, comment, share buttons with counters
 */

import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Share2, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLike } from "../hooks/useLike";

interface PostActionsProps {
  postId: number;
  ownerId: number;
  likes: number;
  userLikes: 0 | 1;
  comments: number;
  reposts: number;
  views?: number;
  formattedLikes: string;
  formattedComments: string;
  formattedReposts: string;
  formattedViews?: string;
}

export function PostActions({
  postId,
  ownerId,
  likes,
  userLikes,
  comments,
  reposts,
  views,
  formattedLikes,
  formattedComments,
  formattedReposts,
  formattedViews,
}: PostActionsProps) {
  const { handleLike, isAnimating } = useLike({
    postId,
    ownerId,
    initialLikes: likes,
    initialUserLikes: userLikes,
  });

  const isLiked = userLikes === 1;

  return (
    <div className="flex items-center justify-between px-2 py-1 border-t border-border">
      <div className="flex items-center gap-1">
        {/* Like */}
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "gap-1.5 text-muted-foreground hover:text-red-500",
            isLiked && "text-red-500"
          )}
          onClick={handleLike}
        >
          <Heart
            className={cn(
              "size-5 transition-transform",
              isLiked && "fill-current",
              isAnimating && "animate-[pulse_0.3s_ease-in-out]"
            )}
          />
          {likes > 0 && <span className="text-sm">{formattedLikes}</span>}
        </Button>

        {/* Comments */}
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 text-muted-foreground hover:text-primary"
        >
          <MessageCircle className="size-5" />
          {comments > 0 && <span className="text-sm">{formattedComments}</span>}
        </Button>

        {/* Share/Repost */}
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 text-muted-foreground hover:text-primary"
        >
          <Share2 className="size-5" />
          {reposts > 0 && <span className="text-sm">{formattedReposts}</span>}
        </Button>
      </div>

      {/* Views */}
      {views !== undefined && views > 0 && (
        <div className="flex items-center gap-1 text-muted-foreground text-sm px-2">
          <Eye className="size-4" />
          <span>{formattedViews}</span>
        </div>
      )}
    </div>
  );
}
