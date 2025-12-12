/**
 * useChats Hook
 * ==============
 * Hook for managing chat list.
 */

import { useEffect, useCallback, useMemo } from "react";
import { useMessengerStore } from "../store/messengerStore";

export function useChats() {
  const {
    chats,
    chatsLoading,
    chatsError,
    chatsPagination,
    selectedChatId,
    searchQuery,
    searchResults,
    loadChats,
    loadMoreChats,
    selectChat,
    setSearchQuery,
  } = useMessengerStore();

  // Load chats on mount
  useEffect(() => {
    if (chats.length === 0 && !chatsLoading) {
      loadChats(true);
    }
  }, [chats.length, chatsLoading, loadChats]);

  // Refresh chats
  const refresh = useCallback(() => {
    loadChats(true);
  }, [loadChats]);

  // Get displayed chats (search results or all chats)
  const displayedChats = useMemo(() => {
    if (searchQuery.trim()) {
      return searchResults;
    }
    return chats;
  }, [searchQuery, searchResults, chats]);

  // Get selected chat
  const selectedChat = useMemo(() => {
    return chats.find((chat) => chat.id === selectedChatId) || null;
  }, [chats, selectedChatId]);

  // Clear search
  const clearSearch = useCallback(() => {
    setSearchQuery("");
  }, [setSearchQuery]);

  return {
    chats: displayedChats,
    allChats: chats,
    selectedChat,
    selectedChatId,
    isLoading: chatsLoading,
    error: chatsError,
    hasMore: chatsPagination.hasMore,
    searchQuery,
    isSearching: searchQuery.trim().length > 0,
    refresh,
    loadMore: loadMoreChats,
    selectChat,
    setSearchQuery,
    clearSearch,
  };
}
