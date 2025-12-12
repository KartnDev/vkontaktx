/**
 * useMessages Hook
 * =================
 * Hook for managing messages in a conversation.
 */

import { useEffect, useCallback, useMemo, useRef } from "react";
import { useMessengerStore } from "../store/messengerStore";
import type { Message } from "../types";

export function useMessages(peerId: number | null) {
  const {
    messages,
    messagesLoading,
    messagesError,
    messagesPagination,
    inputStates,
    loadMessages,
    loadMoreMessages,
    sendMessage,
    setInputText,
    addAttachment,
    removeAttachment,
    clearInput,
    sendTypingIndicator,
  } = useMessengerStore();

  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load messages when peerId changes
  useEffect(() => {
    if (peerId && !messages[peerId]) {
      loadMessages(peerId, true);
    }
  }, [peerId, messages, loadMessages]);

  // Get messages for current peer (reversed for display - oldest first)
  const peerMessages = useMemo(() => {
    if (!peerId || !messages[peerId]) return [];
    // Return reversed copy for chronological display
    return [...messages[peerId]].reverse();
  }, [peerId, messages]);

  // Get loading state
  const isLoading = peerId ? messagesLoading[peerId] || false : false;

  // Get error
  const error = peerId ? messagesError[peerId] || null : null;

  // Get pagination
  const pagination = peerId
    ? messagesPagination[peerId] || { offset: 0, hasMore: true, isLoading: false }
    : { offset: 0, hasMore: false, isLoading: false };

  // Get input state
  const inputState = peerId
    ? inputStates[peerId] || { text: "", attachments: [] }
    : { text: "", attachments: [] };

  // Refresh messages
  const refresh = useCallback(() => {
    if (peerId) {
      loadMessages(peerId, true);
    }
  }, [peerId, loadMessages]);

  // Load more messages
  const loadMore = useCallback(() => {
    if (peerId) {
      loadMoreMessages(peerId);
    }
  }, [peerId, loadMoreMessages]);

  // Send message
  const send = useCallback(
    async (text?: string) => {
      if (!peerId) return;
      const messageText = text || inputState.text;
      if (messageText.trim()) {
        await sendMessage(peerId, messageText);
      }
    },
    [peerId, inputState.text, sendMessage]
  );

  // Handle input change with typing indicator
  const handleInputChange = useCallback(
    (text: string) => {
      if (!peerId) return;
      setInputText(peerId, text);

      // Send typing indicator (debounced)
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      if (text.trim()) {
        sendTypingIndicator(peerId);
        typingTimeoutRef.current = setTimeout(() => {
          typingTimeoutRef.current = null;
        }, 3000);
      }
    },
    [peerId, setInputText, sendTypingIndicator]
  );

  // Handle attachments
  const handleAddAttachment = useCallback(
    (file: File) => {
      if (!peerId) return;
      const attachment = {
        id: `${Date.now()}-${Math.random()}`,
        type: file.type.startsWith("image/") ? "photo" as const : "doc" as const,
        file,
        preview: file.type.startsWith("image/")
          ? URL.createObjectURL(file)
          : undefined,
        uploadProgress: 0,
        uploaded: false,
      };
      addAttachment(peerId, attachment);
    },
    [peerId, addAttachment]
  );

  const handleRemoveAttachment = useCallback(
    (attachmentId: string) => {
      if (!peerId) return;
      removeAttachment(peerId, attachmentId);
    },
    [peerId, removeAttachment]
  );

  const handleClearInput = useCallback(() => {
    if (!peerId) return;
    clearInput(peerId);
  }, [peerId, clearInput]);

  // Group messages by date
  const messagesByDate = useMemo(() => {
    const groups: { date: string; messages: Message[] }[] = [];
    let currentDate = "";

    peerMessages.forEach((message) => {
      const msgDate = new Date(message.date * 1000).toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

      if (msgDate !== currentDate) {
        currentDate = msgDate;
        groups.push({ date: msgDate, messages: [message] });
      } else {
        groups[groups.length - 1].messages.push(message);
      }
    });

    return groups;
  }, [peerMessages]);

  // Cleanup typing timeout
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  return {
    messages: peerMessages,
    messagesByDate,
    isLoading,
    error,
    hasMore: pagination.hasMore,
    inputText: inputState.text,
    attachments: inputState.attachments,
    refresh,
    loadMore,
    send,
    setInputText: handleInputChange,
    addAttachment: handleAddAttachment,
    removeAttachment: handleRemoveAttachment,
    clearInput: handleClearInput,
  };
}
