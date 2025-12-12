/**
 * PostHeader Component
 * ====================
 * Post author info and timestamp
 */

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, ExternalLink, Copy, Flag } from "lucide-react";

interface PostHeaderProps {
  author: {
    id: number;
    name: string;
    photo: string;
    isGroup: boolean;
  };
  date: string;
  postId?: number;
  ownerId?: number;
}

export function PostHeader({ author, date, postId, ownerId }: PostHeaderProps) {
  // Get initials for avatar fallback
  const initials = author.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Build VK profile/group URL
  const authorUrl = author.isGroup
    ? `https://vk.com/club${Math.abs(author.id)}`
    : `https://vk.com/id${author.id}`;

  const postUrl = postId && ownerId ? `https://vk.com/wall${ownerId}_${postId}` : null;

  const handleAuthorClick = () => {
    window.open(authorUrl, "_blank");
  };

  const handleCopyLink = async () => {
    if (postUrl) {
      await navigator.clipboard.writeText(postUrl);
    }
  };

  const handleOpenInVK = () => {
    if (postUrl) {
      window.open(postUrl, "_blank");
    }
  };

  return (
    <div className="flex items-center justify-between p-4 pb-2">
      <div className="flex items-center gap-3">
        <button onClick={handleAuthorClick} className="shrink-0">
          <Avatar className="size-10 hover:opacity-80 transition-opacity cursor-pointer">
            <AvatarImage src={author.photo} alt={author.name} />
            <AvatarFallback className="bg-primary text-primary-foreground text-sm">
              {initials}
            </AvatarFallback>
          </Avatar>
        </button>
        <div className="min-w-0">
          <button
            onClick={handleAuthorClick}
            className="font-medium text-foreground hover:text-primary transition-colors truncate block text-left"
          >
            {author.name}
          </button>
          <div className="text-xs text-muted-foreground">{date}</div>
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" className="text-muted-foreground">
            <MoreHorizontal className="size-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {postUrl && (
            <>
              <DropdownMenuItem onClick={handleOpenInVK}>
                <ExternalLink className="size-4 mr-2" />
                Open in VK
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleCopyLink}>
                <Copy className="size-4 mr-2" />
                Copy link
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          )}
          <DropdownMenuItem onClick={handleAuthorClick}>
            <ExternalLink className="size-4 mr-2" />
            {author.isGroup ? "Go to community" : "Go to profile"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-destructive">
            <Flag className="size-4 mr-2" />
            Report
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
