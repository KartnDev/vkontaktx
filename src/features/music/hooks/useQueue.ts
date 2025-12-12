/**
 * useQueue - Hook for queue management
 */

import { useCallback } from "react";
import { usePlayerStore } from "../store/playerStore";
import type { Track } from "../types";

export function useQueue() {
  const {
    queue,
    queueIndex,
    originalQueue,
    isQueueOpen,
    setQueue,
    addToQueue,
    removeFromQueue,
    clearQueue,
    playFromQueue,
    toggleQueue,
  } = usePlayerStore();

  const currentTrack = queue[queueIndex] || null;
  const upcomingTracks = queue.slice(queueIndex + 1);
  const previousTracks = queue.slice(0, queueIndex);

  const moveTrack = useCallback(
    (fromIndex: number, toIndex: number) => {
      if (
        fromIndex < 0 ||
        fromIndex >= queue.length ||
        toIndex < 0 ||
        toIndex >= queue.length
      ) {
        return;
      }

      const newQueue = [...queue];
      const [removed] = newQueue.splice(fromIndex, 1);
      newQueue.splice(toIndex, 0, removed);

      // Update queue index if needed
      let newQueueIndex = queueIndex;
      if (fromIndex === queueIndex) {
        newQueueIndex = toIndex;
      } else if (fromIndex < queueIndex && toIndex >= queueIndex) {
        newQueueIndex--;
      } else if (fromIndex > queueIndex && toIndex <= queueIndex) {
        newQueueIndex++;
      }

      // We need to update the store directly
      usePlayerStore.setState({
        queue: newQueue,
        queueIndex: newQueueIndex,
      });
    },
    [queue, queueIndex]
  );

  const addToQueueNext = useCallback(
    (track: Track) => {
      const newQueue = [...queue];
      newQueue.splice(queueIndex + 1, 0, track);

      usePlayerStore.setState({
        queue: newQueue,
        originalQueue: [...originalQueue, track],
      });
    },
    [queue, queueIndex, originalQueue]
  );

  const isInQueue = useCallback(
    (trackId: string) => {
      return queue.some((t) => t.id === trackId);
    },
    [queue]
  );

  return {
    queue,
    queueIndex,
    currentTrack,
    upcomingTracks,
    previousTracks,
    isQueueOpen,
    isEmpty: queue.length === 0,
    hasNext: queueIndex < queue.length - 1,
    hasPrevious: queueIndex > 0,

    // Actions
    setQueue,
    addToQueue,
    addToQueueNext,
    removeFromQueue,
    clearQueue,
    playFromQueue,
    moveTrack,
    toggleQueue,
    isInQueue,
  };
}
