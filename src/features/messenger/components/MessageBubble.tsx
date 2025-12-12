/**
 * MessageBubble
 * ==============
 * Individual message display component.
 */

import { useMemo } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Check, CheckCheck, Clock, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Message, VKAttachment } from "../types";

interface MessageBubbleProps {
  message: Message;
  isOutgoing: boolean;
  showAvatar?: boolean;
  avatarUrl?: string;
  avatarFallback?: string;
  className?: string;
}

export function MessageBubble({
  message,
  isOutgoing,
  showAvatar = true,
  avatarUrl,
  avatarFallback = "?",
  className,
}: MessageBubbleProps) {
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

  // Check if message is sticker-only
  const isStickerOnly =
    !message.text &&
    message.attachments.length === 1 &&
    message.attachments[0].type === "sticker";

  return (
    <div
      className={cn(
        "flex gap-2",
        isOutgoing ? "flex-row-reverse" : "flex-row",
        className
      )}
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
          "max-w-[70%] flex flex-col",
          isOutgoing ? "items-end" : "items-start"
        )}
      >
        {/* Bubble */}
        <div
          className={cn(
            "rounded-2xl px-3 py-2",
            isStickerOnly
              ? "bg-transparent"
              : isOutgoing
              ? "bg-primary text-primary-foreground rounded-tr-sm"
              : "bg-muted rounded-tl-sm"
          )}
        >
          {/* Text */}
          {message.text && (
            <p className="text-sm whitespace-pre-wrap break-words">
              {message.text}
            </p>
          )}

          {/* Attachments */}
          {message.attachments.length > 0 && (
            <div
              className={cn(
                "flex flex-col gap-2",
                message.text && "mt-2"
              )}
            >
              {message.attachments.map((attachment, index) =>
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
