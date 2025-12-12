/**
 * ChatList
 * =========
 * Left sidebar with list of conversations.
 */

import { useCallback, useRef } from "react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChatListItem } from "./ChatListItem";
import { useChats } from "../hooks/useChats";

interface ChatListProps {
  className?: string;
}

export function ChatList({ className }: ChatListProps) {
  const {
    chats,
    selectedChatId,
    isLoading,
    error,
    hasMore,
    searchQuery,
    isSearching,
    loadMore,
    selectChat,
    setSearchQuery,
    clearSearch,
  } = useChats();

  const scrollRef = useRef<HTMLDivElement>(null);

  // Handle scroll for infinite loading
  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const target = e.target as HTMLDivElement;
      const isNearBottom =
        target.scrollHeight - target.scrollTop - target.clientHeight < 100;

      if (isNearBottom && hasMore && !isLoading) {
        loadMore();
      }
    },
    [hasMore, isLoading, loadMore]
  );

  return (
    <div className={cn("flex flex-col h-full bg-card", className)}>
      {/* Search header */}
      <div className="p-3 border-b border-border">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск..."
            className="pl-9 pr-9"
          />
          {searchQuery && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7"
              onClick={clearSearch}
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Chat list */}
      <ScrollArea className="flex-1">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="h-full"
        >
          {/* Loading state (initial) */}
          {isLoading && chats.length === 0 && (
            <div className="p-3 space-y-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="w-12 h-12 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error state */}
          {error && (
            <div className="p-4 text-center text-sm text-destructive">
              {error}
            </div>
          )}

          {/* Empty state */}
          {!isLoading && chats.length === 0 && !error && (
            <div className="p-4 text-center text-sm text-muted-foreground">
              {isSearching ? "Ничего не найдено" : "Нет диалогов"}
            </div>
          )}

          {/* Chat items */}
          {chats.map((chat) => (
            <ChatListItem
              key={chat.id}
              chat={chat}
              isSelected={chat.id === selectedChatId}
              onClick={() => selectChat(chat.id)}
            />
          ))}

          {/* Loading more indicator */}
          {isLoading && chats.length > 0 && (
            <div className="p-3 flex justify-center">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
