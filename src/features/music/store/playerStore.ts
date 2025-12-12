/**
 * Player Store - Zustand store for music player state
 */

import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import type { PlayerStore, Track, RepeatMode } from "../types";

// Fisher-Yates shuffle
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export const usePlayerStore = create<PlayerStore>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        currentTrack: null,
        isPlaying: false,
        currentTime: 0,
        duration: 0,
        volume: 0.7,
        isMuted: false,
        queue: [],
        queueIndex: -1,
        originalQueue: [],
        repeatMode: "off" as RepeatMode,
        shuffleMode: "off",
        isQueueOpen: false,

        // Playback controls
        play: () => set({ isPlaying: true }),
        pause: () => set({ isPlaying: false }),
        toggle: () => set((state) => ({ isPlaying: !state.isPlaying })),
        stop: () =>
          set({
            isPlaying: false,
            currentTime: 0,
            currentTrack: null,
            queueIndex: -1,
          }),

        next: () => {
          const { queue, queueIndex, repeatMode } = get();
          if (queue.length === 0) return;

          let nextIndex = queueIndex + 1;

          if (nextIndex >= queue.length) {
            if (repeatMode === "all") {
              nextIndex = 0;
            } else {
              set({ isPlaying: false });
              return;
            }
          }

          set({
            queueIndex: nextIndex,
            currentTrack: queue[nextIndex],
            currentTime: 0,
            isPlaying: true,
          });
        },

        previous: () => {
          const { queue, queueIndex, currentTime } = get();
          if (queue.length === 0) return;

          // If more than 3 seconds into the song, restart it
          if (currentTime > 3) {
            set({ currentTime: 0 });
            return;
          }

          let prevIndex = queueIndex - 1;
          if (prevIndex < 0) {
            prevIndex = queue.length - 1;
          }

          set({
            queueIndex: prevIndex,
            currentTrack: queue[prevIndex],
            currentTime: 0,
            isPlaying: true,
          });
        },

        seek: (time: number) => set({ currentTime: time }),

        // Volume
        setVolume: (volume: number) => set({ volume, isMuted: false }),
        toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),

        // Queue management
        setQueue: (tracks: Track[], startIndex = 0, autoPlay = true) => {
          const { shuffleMode } = get();
          const originalQueue = [...tracks];

          let queue = tracks;
          let queueIndex = startIndex;

          if (shuffleMode === "on" && tracks.length > 0) {
            const currentTrack = tracks[startIndex];
            const otherTracks = tracks.filter((_, i) => i !== startIndex);
            queue = [currentTrack, ...shuffleArray(otherTracks)];
            queueIndex = 0;
          }

          set({
            queue,
            originalQueue,
            queueIndex,
            currentTrack: queue[queueIndex] || null,
            currentTime: 0,
            isPlaying: autoPlay,
          });
        },

        addToQueue: (track: Track) => {
          set((state) => ({
            queue: [...state.queue, track],
            originalQueue: [...state.originalQueue, track],
          }));
        },

        removeFromQueue: (index: number) => {
          const { queue, queueIndex, originalQueue } = get();
          if (index < 0 || index >= queue.length) return;

          const newQueue = queue.filter((_, i) => i !== index);
          const newOriginalQueue = originalQueue.filter(
            (t) => t.id !== queue[index].id
          );

          let newQueueIndex = queueIndex;
          if (index < queueIndex) {
            newQueueIndex--;
          } else if (index === queueIndex) {
            // Current track removed, play next or stop
            if (newQueue.length === 0) {
              set({
                queue: [],
                originalQueue: [],
                queueIndex: -1,
                currentTrack: null,
                isPlaying: false,
              });
              return;
            }
            newQueueIndex = Math.min(index, newQueue.length - 1);
          }

          set({
            queue: newQueue,
            originalQueue: newOriginalQueue,
            queueIndex: newQueueIndex,
            currentTrack: newQueue[newQueueIndex] || null,
          });
        },

        clearQueue: () =>
          set({
            queue: [],
            originalQueue: [],
            queueIndex: -1,
            currentTrack: null,
            isPlaying: false,
            currentTime: 0,
          }),

        playTrack: (track: Track) => {
          const { queue } = get();
          const existingIndex = queue.findIndex((t) => t.id === track.id);

          if (existingIndex !== -1) {
            set({
              queueIndex: existingIndex,
              currentTrack: track,
              currentTime: 0,
              isPlaying: true,
            });
          } else {
            // Add to queue and play
            set((state) => ({
              queue: [...state.queue, track],
              originalQueue: [...state.originalQueue, track],
              queueIndex: state.queue.length,
              currentTrack: track,
              currentTime: 0,
              isPlaying: true,
            }));
          }
        },

        playFromQueue: (index: number) => {
          const { queue } = get();
          if (index < 0 || index >= queue.length) return;

          set({
            queueIndex: index,
            currentTrack: queue[index],
            currentTime: 0,
            isPlaying: true,
          });
        },

        // Modes
        toggleShuffle: () => {
          const { shuffleMode, originalQueue, queueIndex, queue } = get();

          if (shuffleMode === "off") {
            // Enable shuffle
            if (queue.length > 0) {
              const currentTrack = queue[queueIndex];
              const otherTracks = originalQueue.filter(
                (t) => t.id !== currentTrack?.id
              );
              const shuffledQueue = currentTrack
                ? [currentTrack, ...shuffleArray(otherTracks)]
                : shuffleArray(originalQueue);

              set({
                shuffleMode: "on",
                queue: shuffledQueue,
                queueIndex: 0,
              });
            } else {
              set({ shuffleMode: "on" });
            }
          } else {
            // Disable shuffle - restore original order
            const currentTrack = queue[queueIndex];
            const newIndex = originalQueue.findIndex(
              (t) => t.id === currentTrack?.id
            );

            set({
              shuffleMode: "off",
              queue: [...originalQueue],
              queueIndex: newIndex >= 0 ? newIndex : 0,
            });
          }
        },

        toggleRepeat: () => {
          const { repeatMode } = get();
          const modes: RepeatMode[] = ["off", "all", "one"];
          const currentIndex = modes.indexOf(repeatMode);
          const nextMode = modes[(currentIndex + 1) % modes.length];
          set({ repeatMode: nextMode });
        },

        // Internal state updates
        setCurrentTime: (currentTime: number) => set({ currentTime }),
        setDuration: (duration: number) => set({ duration }),
        setIsPlaying: (isPlaying: boolean) => set({ isPlaying }),
        setCurrentTrack: (track: Track | null) =>
          set({ currentTrack: track, currentTime: 0 }),

        // UI
        toggleQueue: () => set((state) => ({ isQueueOpen: !state.isQueueOpen })),
      }),
      {
        name: "vkx-player-storage",
        partialize: (state) => ({
          volume: state.volume,
          isMuted: state.isMuted,
          repeatMode: state.repeatMode,
          shuffleMode: state.shuffleMode,
        }),
      }
    ),
    { name: "PlayerStore" }
  )
);
