/**
 * ChatListItem
 * =============
 * Individual chat item in the chat list.
 */

import { useMemo } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { TypingIndicator } from "./TypingIndicator";
import type { Chat } from "../types";

interface ChatListItemProps {
  chat: Chat;
  isSelected?: boolean;
  onClick?: () => void;
  className?: string;
}

export function ChatListItem({
  chat,
  isSelected,
  onClick,
  className,
}: ChatListItemProps) {
  // Format time
  const time = useMemo(() => {
    if (!chat.lastMessage) return "";
    const date = new Date(chat.lastMessage.date * 1000);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();

    if (isToday) {
      return date.toLocaleTimeString("ru-RU", {
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) {
      return "вчера";
    }

    // This year
    if (date.getFullYear() === now.getFullYear()) {
      return date.toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "short",
      });
    }

    return date.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "short",
      year: "2-digit",
    });
  }, [chat.lastMessage]);

  // Get last message preview
  const lastMessagePreview = useMemo(() => {
    if (!chat.lastMessage) return "";

    const msg = chat.lastMessage;

    // If it's our outgoing message
    const prefix = msg.out === 1 ? "Вы: " : "";

    if (msg.text) {
      return prefix + msg.text;
    }

    // Check attachments
    if (msg.attachments?.length > 0) {
      const attachment = msg.attachments[0];
      switch (attachment.type) {
        case "photo":
          return prefix + "Фотография";
        case "video":
          return prefix + "Видео";
        case "audio":
          return prefix + "Аудио";
        case "doc":
          return prefix + "Документ";
        case "sticker":
          return prefix + "Стикер";
        case "link":
          return prefix + "Ссылка";
        default:
          return prefix + "Вложение";
      }
    }

    return prefix + "Сообщение";
  }, [chat.lastMessage]);

  // Get initials for avatar fallback
  const initials = useMemo(() => {
    return chat.title
      .split(" ")
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  }, [chat.title]);

  return (
    <div
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors",
        "hover:bg-muted/50",
        isSelected && "bg-muted",
        className
      )}
    >
      {/* Avatar with online indicator */}
      <div className="relative shrink-0">
        <Avatar className="w-12 h-12">
          <AvatarImage src={chat.photo} />
          <AvatarFallback className="text-sm">{initials}</AvatarFallback>
        </Avatar>
        {chat.isOnline && (
          <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-card" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Top row: Name and time */}
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium truncate">{chat.title}</span>
          <span className="text-xs text-muted-foreground shrink-0">{time}</span>
        </div>

        {/* Bottom row: Message preview and unread count */}
        <div className="flex items-center justify-between gap-2 mt-0.5">
          {chat.isTyping ? (
            <TypingIndicator className="text-primary" />
          ) : (
            <span className="text-sm text-muted-foreground truncate">
              {lastMessagePreview}
            </span>
          )}

          {chat.unreadCount > 0 && (
            <Badge variant="default" className="shrink-0 min-w-[20px] h-5 text-xs">
              {chat.unreadCount > 99 ? "99+" : chat.unreadCount}
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}
