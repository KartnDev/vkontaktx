/**
 * useTyping Hook
 * ===============
 * Hook for managing typing indicators.
 */

import { useMemo } from "react";
import { useMessengerStore } from "../store/messengerStore";

export function useTyping(peerId: number | null) {
  const { typingActivities, setTyping, clearTyping } = useMessengerStore();

  // Get typing activity for current peer
  const typingActivity = useMemo(() => {
    if (!peerId) return null;
    return typingActivities[peerId] || null;
  }, [peerId, typingActivities]);

  // Check if someone is typing
  const isTyping = useMemo(() => {
    return typingActivity !== null && typingActivity.userIds.length > 0;
  }, [typingActivity]);

  // Get typing user ids
  const typingUserIds = useMemo(() => {
    return typingActivity?.userIds || [];
  }, [typingActivity]);

  // Format typing text
  const typingText = useMemo(() => {
    if (!isTyping) return "";
    const count = typingUserIds.length;
    if (count === 1) {
      return "печатает...";
    } else if (count <= 3) {
      return "печатают...";
    } else {
      return `${count} человек печатают...`;
    }
  }, [isTyping, typingUserIds]);

  return {
    isTyping,
    typingUserIds,
    typingText,
    setTyping: (userIds: number[]) => peerId && setTyping(peerId, userIds),
    clearTyping: () => peerId && clearTyping(peerId),
  };
}
