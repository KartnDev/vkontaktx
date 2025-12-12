/**
 * MessageBubble
 * ==============
 * Individual message display component.
 */

import { useMemo, useState, useCallback } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Check, CheckCheck, Clock, AlertCircle, MoreHorizontal, Reply, Forward, Copy, Trash2, Edit2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Message, VKAttachment } from "../types";

// Common reaction emojis
const REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "😡"];

interface MessageBubbleProps {
  message: Message;
  isOutgoing: boolean;
  showAvatar?: boolean;
  avatarUrl?: string;
  avatarFallback?: string;
  className?: string;
  onReply?: (message: Message) => void;
  onForward?: (message: Message) => void;
  onEdit?: (message: Message) => void;
  onDelete?: (message: Message) => void;
  onReaction?: (message: Message, reaction: string) => void;
  onSelect?: (message: Message) => void;
}

export function MessageBubble({
  message,
  isOutgoing,
  showAvatar = true,
  avatarUrl,
  avatarFallback = "?",
  className,
  onReply,
  onForward,
  onEdit,
  onDelete,
  onReaction,
  onSelect,
}: MessageBubbleProps) {
  const [showActions, setShowActions] = useState(false);
  const [showReactions, setShowReactions] = useState(false);

  const handleCopyText = useCallback(() => {
    if (message.text) {
      navigator.clipboard.writeText(message.text);
    }
  }, [message.text]);

  const handleReaction = useCallback((reaction: string) => {
    onReaction?.(message, reaction);
    setShowReactions(false);
  }, [message, onReaction]);

  // Format time
  const time = useMemo(() => {
    const date = new Date(message.date * 1000);
    return date.toLocaleTimeString("ru-RU", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }, [message.date]);

  // Status icon
  const statusIcon = useMemo(() => {
    if (!isOutgoing) return null;

    switch (message.status) {
      case "sending":
        return <Clock className="w-3 h-3" />;
      case "sent":
        return <Check className="w-3 h-3" />;
      case "delivered":
        return <CheckCheck className="w-3 h-3" />;
      case "read":
        return <CheckCheck className="w-3 h-3 text-primary" />;
      case "error":
        return <AlertCircle className="w-3 h-3 text-destructive" />;
      default:
        return message.read_state === 1 ? (
          <CheckCheck className="w-3 h-3 text-primary" />
        ) : (
          <Check className="w-3 h-3" />
        );
    }
  }, [isOutgoing, message.status, message.read_state]);

  // Render attachment
  const renderAttachment = (attachment: VKAttachment, index: number) => {
    switch (attachment.type) {
      case "photo": {
        const photo = attachment.photo;
        if (!photo || !photo.sizes || photo.sizes.length === 0) return null;
        // Get best size
        const bestSize =
          photo.sizes.find((s) => s.type === "x") ||
          photo.sizes.find((s) => s.type === "y") ||
          photo.sizes[photo.sizes.length - 1];
        if (!bestSize) return null;
        return (
          <img
            key={index}
            src={bestSize.url}
            alt="Photo"
            className="max-w-full max-h-64 rounded-md cursor-pointer hover:opacity-90 transition-opacity"
          />
        );
      }
      case "sticker": {
        const sticker = attachment.sticker;
        if (!sticker || !sticker.images || sticker.images.length === 0) return null;
        const stickerImg =
          sticker.images.find((i) => i.width === 128) ||
          sticker.images[sticker.images.length - 1];
        if (!stickerImg) return null;
        return (
          <img
            key={index}
            src={stickerImg.url}
            alt="Sticker"
            className="w-32 h-32 object-contain"
          />
        );
      }
      case "doc": {
        const doc = attachment.doc;
        if (!doc) return null;
        return (
          <a
            key={index}
            href={doc.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 p-2 bg-muted/50 rounded-md hover:bg-muted transition-colors"
          >
            <div className="w-10 h-10 bg-primary/10 rounded flex items-center justify-center text-xs font-medium text-primary">
              {doc.ext.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="truncate text-sm font-medium">{doc.title}</div>
              <div className="text-xs text-muted-foreground">
                {formatFileSize(doc.size)}
              </div>
            </div>
          </a>
        );
      }
      case "link": {
        const link = attachment.link;
        if (!link) return null;
        return (
          <a
            key={index}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block p-2 bg-muted/50 rounded-md hover:bg-muted transition-colors"
          >
            <div className="text-sm font-medium text-primary truncate">
              {link.title}
            </div>
            {link.description && (
              <div className="text-xs text-muted-foreground line-clamp-2">
                {link.description}
              </div>
            )}
            <div className="text-xs text-muted-foreground/70 truncate mt-1">
              {link.caption || new URL(link.url).hostname}
            </div>
          </a>
        );
      }
      case "wall":
      case "wall_reply": {
        const wall = attachment.wall || attachment.wall_reply;
        if (!wall) return null;
        const wallUrl = `https://vk.com/wall${wall.owner_id}_${wall.id}`;
        return (
          <a
            key={index}
            href={wallUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block p-3 bg-muted/50 rounded-md hover:bg-muted transition-colors border-l-2 border-primary"
          >
            <div className="text-xs text-muted-foreground mb-1">
              {attachment.type === "wall" ? "Запись на стене" : "Комментарий"}
            </div>
            {wall.text && (
              <div className="text-sm line-clamp-3">
                {wall.text}
              </div>
            )}
            {wall.attachments && wall.attachments.length > 0 && !wall.text && (
              <div className="text-sm text-muted-foreground italic">
                {wall.attachments.length} вложени{wall.attachments.length === 1 ? "е" : wall.attachments.length < 5 ? "я" : "й"}
              </div>
            )}
            {wall.likes && (
              <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                <span>❤️ {wall.likes.count}</span>
                {wall.reposts && <span>🔄 {wall.reposts.count}</span>}
                {wall.views && <span>👁 {wall.views.count}</span>}
              </div>
            )}
          </a>
        );
      }
      case "gift": {
        const gift = attachment.gift;
        if (!gift) return null;
        const imgUrl = gift.thumb_256 || gift.thumb_96 || gift.thumb_48;
        return (
          <div key={index} className="flex flex-col items-center gap-1">
            {imgUrl && (
              <img
                src={imgUrl}
                alt="Gift"
                className="w-24 h-24 object-contain"
              />
            )}
            <span className="text-xs text-muted-foreground">Подарок</span>
          </div>
        );
      }
      case "video": {
        const video = attachment.video;
        if (!video) return null;
        const thumbnail = video.image?.[video.image.length - 1]?.url;
        const videoUrl = `https://vk.com/video${video.owner_id}_${video.id}`;
        return (
          <a
            key={index}
            href={videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="relative block rounded-md overflow-hidden hover:opacity-90 transition-opacity"
          >
            {thumbnail && (
              <img
                src={thumbnail}
                alt={video.title}
                className="max-w-full max-h-48 object-cover"
              />
            )}
            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
              <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
                <div className="w-0 h-0 border-t-[8px] border-t-transparent border-l-[14px] border-l-primary border-b-[8px] border-b-transparent ml-1" />
              </div>
            </div>
            <div className="absolute bottom-2 left-2 right-2">
              <div className="text-xs text-white truncate drop-shadow-md">{video.title}</div>
              <div className="text-xs text-white/70 drop-shadow-md">
                {Math.floor(video.duration / 60)}:{String(video.duration % 60).padStart(2, "0")}
              </div>
            </div>
          </a>
        );
      }
      case "audio": {
        const audio = attachment.audio;
        if (!audio) return null;
        return (
          <div
            key={index}
            className="flex items-center gap-2 p-2 bg-muted/50 rounded-md"
          >
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
              🎵
            </div>
            <div className="flex-1 min-w-0">
              <div className="truncate text-sm font-medium">{audio.title}</div>
              <div className="text-xs text-muted-foreground truncate">
                {audio.artist}
              </div>
            </div>
            <div className="text-xs text-muted-foreground">
              {Math.floor(audio.duration / 60)}:{String(audio.duration % 60).padStart(2, "0")}
            </div>
          </div>
        );
      }
      default:
        return (
          <div
            key={index}
            className="text-xs text-muted-foreground italic"
          >
            [Вложение: {attachment.type}]
          </div>
        );
    }
  };

  // Safely get attachments (may be undefined from API)
  const attachments = message.attachments || [];

  // Check if message is sticker-only
  const isStickerOnly =
    !message.text &&
    attachments.length === 1 &&
    attachments[0].type === "sticker";

  return (
    <div
      className={cn(
        "flex gap-2 group relative",
        isOutgoing ? "flex-row-reverse" : "flex-row",
        className
      )}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => {
        setShowActions(false);
        setShowReactions(false);
      }}
      onClick={() => onSelect?.(message)}
    >
      {/* Avatar */}
      {showAvatar && !isOutgoing && (
        <Avatar className="w-8 h-8 shrink-0">
          <AvatarImage src={avatarUrl} />
          <AvatarFallback className="text-xs">{avatarFallback}</AvatarFallback>
        </Avatar>
      )}

      {/* Message content */}
      <div
        className={cn(
          "max-w-[70%] flex flex-col relative",
          isOutgoing ? "items-end" : "items-start"
        )}
      >
        {/* Action buttons */}
        {showActions && (
          <div
            className={cn(
              "absolute -top-8 flex items-center gap-1 bg-background border rounded-lg shadow-lg p-1 z-10",
              isOutgoing ? "right-0" : "left-0"
            )}
          >
            {/* Quick reactions */}
            {showReactions ? (
              <div className="flex items-center gap-0.5 px-1">
                {REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReaction(emoji);
                    }}
                    className="hover:scale-125 transition-transform p-1 text-base"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowReactions(true);
                  }}
                >
                  <span className="text-sm">😊</span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={(e) => {
                    e.stopPropagation();
                    onReply?.(message);
                  }}
                >
                  <Reply className="w-4 h-4" />
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align={isOutgoing ? "end" : "start"}>
                    <DropdownMenuItem onClick={() => onReply?.(message)}>
                      <Reply className="w-4 h-4 mr-2" />
                      Ответить
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onForward?.(message)}>
                      <Forward className="w-4 h-4 mr-2" />
                      Переслать
                    </DropdownMenuItem>
                    {message.text && (
                      <DropdownMenuItem onClick={handleCopyText}>
                        <Copy className="w-4 h-4 mr-2" />
                        Копировать текст
                      </DropdownMenuItem>
                    )}
                    {isOutgoing && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => onEdit?.(message)}>
                          <Edit2 className="w-4 h-4 mr-2" />
                          Редактировать
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onDelete?.(message)}
                          className="text-destructive"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Удалить
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
          </div>
        )}

        {/* Bubble */}
        <div
          className={cn(
            "rounded-2xl px-3 py-2 cursor-pointer transition-opacity",
            isStickerOnly
              ? "bg-transparent"
              : isOutgoing
              ? "bg-primary text-primary-foreground rounded-tr-sm"
              : "bg-muted rounded-tl-sm",
            message.isSelected && "ring-2 ring-primary"
          )}
        >
          {/* Text */}
          {message.text && (
            <p className="text-sm whitespace-pre-wrap break-words">
              {message.text}
            </p>
          )}

          {/* Attachments */}
          {attachments.length > 0 && (
            <div
              className={cn(
                "flex flex-col gap-2",
                message.text && "mt-2"
              )}
            >
              {attachments.map((attachment, index) =>
                renderAttachment(attachment, index)
              )}
            </div>
          )}
        </div>

        {/* Time and status */}
        <div
          className={cn(
            "flex items-center gap-1 mt-1 text-xs text-muted-foreground",
            isOutgoing ? "flex-row-reverse" : "flex-row"
          )}
        >
          <span>{time}</span>
          {statusIcon}
        </div>
      </div>
    </div>
  );
}

// Helper function to format file size
function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}
