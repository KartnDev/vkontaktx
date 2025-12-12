/**
 * PostActions Component
 * =====================
 * Like, comment, share buttons with counters
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Heart, MessageCircle, Share2, Eye, Check } from "lucide-react";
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
  onCommentsClick?: () => void;
  onShareClick?: () => void;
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
  onCommentsClick,
  onShareClick,
}: PostActionsProps) {
  const { handleLike, isAnimating } = useLike({
    postId,
    ownerId,
    initialLikes: likes,
    initialUserLikes: userLikes,
  });

  const [showShareTooltip, setShowShareTooltip] = useState(false);
  const isLiked = userLikes === 1;

  const handleCommentsClick = () => {
    if (onCommentsClick) {
      onCommentsClick();
    } else {
      // Open post in VK web
      const postUrl = `https://vk.com/wall${ownerId}_${postId}`;
      window.open(postUrl, "_blank");
    }
  };

  const handleShareClick = async () => {
    if (onShareClick) {
      onShareClick();
      return;
    }

    // Copy link to clipboard
    const postUrl = `https://vk.com/wall${ownerId}_${postId}`;
    try {
      await navigator.clipboard.writeText(postUrl);
      setShowShareTooltip(true);
      setTimeout(() => setShowShareTooltip(false), 2000);
    } catch {
      // Fallback: open in new tab
      window.open(postUrl, "_blank");
    }
  };

  return (
    <TooltipProvider>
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
                isAnimating && "scale-125"
              )}
            />
            {likes > 0 && <span className="text-sm">{formattedLikes}</span>}
          </Button>

          {/* Comments */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5 text-muted-foreground hover:text-primary"
                onClick={handleCommentsClick}
              >
                <MessageCircle className="size-5" />
                {comments > 0 && <span className="text-sm">{formattedComments}</span>}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Open comments</p>
            </TooltipContent>
          </Tooltip>

          {/* Share/Repost */}
          <Tooltip open={showShareTooltip}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "gap-1.5 text-muted-foreground hover:text-primary",
                  showShareTooltip && "text-green-500"
                )}
                onClick={handleShareClick}
              >
                {showShareTooltip ? (
                  <Check className="size-5" />
                ) : (
                  <Share2 className="size-5" />
                )}
                {reposts > 0 && <span className="text-sm">{formattedReposts}</span>}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{showShareTooltip ? "Link copied!" : "Copy link"}</p>
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Views */}
        {views !== undefined && views > 0 && (
          <div className="flex items-center gap-1 text-muted-foreground text-sm px-2">
            <Eye className="size-4" />
            <span>{formattedViews}</span>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}
