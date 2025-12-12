/**
 * PostHeader Component
 * ====================
 * Post author info and timestamp
 */

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";

interface PostHeaderProps {
  author: {
    id: number;
    name: string;
    photo: string;
    isGroup: boolean;
  };
  date: string;
}

export function PostHeader({ author, date }: PostHeaderProps) {
  // Get initials for avatar fallback
  const initials = author.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex items-center justify-between p-4 pb-2">
      <div className="flex items-center gap-3">
        <Avatar className="size-10">
          <AvatarImage src={author.photo} alt={author.name} />
          <AvatarFallback className="bg-primary text-primary-foreground text-sm">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <button className="font-medium text-foreground hover:text-primary transition-colors truncate block text-left">
            {author.name}
          </button>
          <div className="text-xs text-muted-foreground">{date}</div>
        </div>
      </div>
      <Button variant="ghost" size="icon-sm" className="text-muted-foreground">
        <MoreHorizontal className="size-5" />
      </Button>
    </div>
  );
}
