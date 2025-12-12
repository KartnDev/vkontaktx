/**
 * ChatWindow
 * ===========
 * Right panel with messages and input.
 */

import { useCallback, useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Phone, Video, MoreVertical, ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { MessageBubble } from "./MessageBubble";
import { MessageInput } from "./MessageInput";
import { TypingIndicator } from "./TypingIndicator";
import { useMessages } from "../hooks/useMessages";
import { useTyping } from "../hooks/useTyping";
import type { Chat } from "../types";

interface ChatWindowProps {
  chat: Chat;
  currentUserId?: number;
  className?: string;
}

export function ChatWindow({ chat, currentUserId = 0, className }: ChatWindowProps) {
  const {
    messagesByDate,
    isLoading,
    error,
    hasMore,
    inputText,
    attachments,
    loadMore,
    send,
    setInputText,
    addAttachment,
    removeAttachment,
  } = useMessages(chat.id);

  const { isTyping, typingText } = useTyping(chat.id);

  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isAtBottomRef = useRef(true);

  // Get initials for avatar fallback
  const initials = chat.title
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  // Format online status
  const getOnlineStatus = () => {
    if (chat.isOnline) return "онлайн";
    if (chat.lastSeen) {
      const date = new Date(chat.lastSeen * 1000);
      const now = new Date();
      const isToday = date.toDateString() === now.toDateString();

      if (isToday) {
        return `был(а) в ${date.toLocaleTimeString("ru-RU", {
          hour: "2-digit",
          minute: "2-digit",
        })}`;
      }

      return `был(а) ${date.toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "short",
      })}`;
    }
    return "";
  };

  // Scroll to bottom
  const scrollToBottom = useCallback((smooth = true) => {
    messagesEndRef.current?.scrollIntoView({
      behavior: smooth ? "smooth" : "instant",
    });
  }, []);

  // Handle scroll for loading more and tracking position
  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const target = e.target as HTMLDivElement;

      // Check if at bottom
      isAtBottomRef.current =
        target.scrollHeight - target.scrollTop - target.clientHeight < 50;

      // Load more when scrolling up
      if (target.scrollTop < 100 && hasMore && !isLoading) {
        loadMore();
      }
    },
    [hasMore, isLoading, loadMore]
  );

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (isAtBottomRef.current) {
      scrollToBottom(false);
    }
  }, [messagesByDate, scrollToBottom]);

  // Scroll to bottom on initial load
  useEffect(() => {
    scrollToBottom(false);
  }, [chat.id, scrollToBottom]);

  // Handle send
  const handleSend = useCallback(() => {
    if (inputText.trim()) {
      send();
      scrollToBottom();
    }
  }, [inputText, send, scrollToBottom]);

  return (
    <div className={cn("flex flex-col h-full bg-background", className)}>
      {/* Chat header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card">
        {/* Avatar */}
        <div className="relative">
          <Avatar className="w-10 h-10">
            <AvatarImage src={chat.photo} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          {chat.isOnline && (
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-card" />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="font-medium truncate">{chat.title}</div>
          <div className="text-xs text-muted-foreground">
            {isTyping ? (
              <span className="text-primary">{typingText}</span>
            ) : (
              getOnlineStatus()
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon">
            <Phone className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <Video className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <MoreVertical className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 relative overflow-hidden">
        <ScrollArea className="h-full">
          <div
            ref={scrollAreaRef}
            onScroll={handleScroll}
            className="h-full p-4"
          >
            {/* Loading more indicator */}
            {isLoading && messagesByDate.length > 0 && (
              <div className="flex justify-center py-4">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            )}

            {/* Initial loading state */}
            {isLoading && messagesByDate.length === 0 && (
              <div className="space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className={cn(
                      "flex gap-2",
                      i % 2 === 0 ? "flex-row" : "flex-row-reverse"
                    )}
                  >
                    {i % 2 === 0 && <Skeleton className="w-8 h-8 rounded-full" />}
                    <Skeleton
                      className={cn(
                        "h-16 rounded-2xl",
                        i % 2 === 0 ? "w-48 rounded-tl-sm" : "w-40 rounded-tr-sm"
                      )}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Error state */}
            {error && (
              <div className="text-center text-sm text-destructive py-4">
                {error}
              </div>
            )}

            {/* Messages grouped by date */}
            {messagesByDate.map((group) => (
              <div key={group.date}>
                {/* Date divider */}
                <div className="flex items-center justify-center py-4">
                  <div className="px-3 py-1 text-xs text-muted-foreground bg-muted rounded-full">
                    {group.date}
                  </div>
                </div>

                {/* Messages */}
                <div className="space-y-2">
                  {group.messages.map((message, index) => {
                    const isOutgoing = message.out === 1 || message.from_id === currentUserId;
                    const prevMessage = group.messages[index - 1];
                    const showAvatar =
                      !isOutgoing &&
                      (!prevMessage || prevMessage.from_id !== message.from_id);

                    return (
                      <MessageBubble
                        key={message.id}
                        message={message}
                        isOutgoing={isOutgoing}
                        showAvatar={showAvatar}
                        avatarUrl={!isOutgoing ? chat.photo : undefined}
                        avatarFallback={initials}
                      />
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {isTyping && (
              <div className="flex items-center gap-2 mt-4">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={chat.photo} />
                  <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                </Avatar>
                <div className="px-3 py-2 bg-muted rounded-2xl rounded-tl-sm">
                  <TypingIndicator text="" />
                </div>
              </div>
            )}

            {/* Scroll anchor */}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Scroll to bottom button */}
        {!isAtBottomRef.current && (
          <Button
            variant="secondary"
            size="icon"
            className="absolute bottom-4 right-4 rounded-full shadow-lg"
            onClick={() => scrollToBottom()}
          >
            <ArrowDown className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Message input */}
      <MessageInput
        value={inputText}
        onChange={setInputText}
        onSend={handleSend}
        onAttach={addAttachment}
        onRemoveAttachment={removeAttachment}
        attachments={attachments}
      />
    </div>
  );
}

// Empty state component
export function ChatWindowEmpty({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center h-full bg-background text-muted-foreground",
        className
      )}
    >
      <div className="text-6xl mb-4">💬</div>
      <div className="text-lg font-medium">Выберите диалог</div>
      <div className="text-sm">Выберите диалог из списка слева</div>
    </div>
  );
}
