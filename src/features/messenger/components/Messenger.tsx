/**
 * Messenger - Main messenger component
 *
 * Features:
 * - Chat list with search
 * - Message history with infinite scroll
 * - Send text messages
 * - Typing indicators
 * - Online status
 * - Unread count badges
 */

import { cn } from "@/lib/utils";
import { ChatList } from "./ChatList";
import { ChatWindow, ChatWindowEmpty } from "./ChatWindow";
import { useChats } from "../hooks/useChats";

interface MessengerProps {
  currentUserId?: number;
  className?: string;
}

export function Messenger({ currentUserId, className }: MessengerProps) {
  const { selectedChat } = useChats();

  return (
    <div className={cn("flex h-full", className)}>
      {/* Chat list - left panel */}
      <ChatList className="w-80 border-r border-border shrink-0" />

      {/* Chat window - right panel */}
      {selectedChat ? (
        <ChatWindow
          chat={selectedChat}
          currentUserId={currentUserId}
          className="flex-1"
        />
      ) : (
        <ChatWindowEmpty className="flex-1" />
      )}
    </div>
  );
}
