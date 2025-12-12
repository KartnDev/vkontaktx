/**
 * usePlayer - Main hook for player controls
 * Combines store actions with audio management
 */

import { useEffect, useCallback } from "react";
import { usePlayerStore } from "../store/playerStore";
import { useAudio } from "./useAudio";

export function usePlayer() {
  const { seek } = useAudio();

  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    repeatMode,
    shuffleMode,
    queue,
    queueIndex,
    isQueueOpen,
    play,
    pause,
    toggle,
    stop,
    next,
    previous,
    setVolume,
    toggleMute,
    toggleShuffle,
    toggleRepeat,
    setQueue,
    addToQueue,
    removeFromQueue,
    clearQueue,
    playTrack,
    playFromQueue,
    toggleQueue,
  } = usePlayerStore();

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      switch (e.code) {
        case "Space":
          e.preventDefault();
          toggle();
          break;
        case "ArrowLeft":
          if (e.shiftKey) {
            previous();
          } else {
            // Seek backward 5 seconds
            seek(Math.max(0, currentTime - 5));
          }
          break;
        case "ArrowRight":
          if (e.shiftKey) {
            next();
          } else {
            // Seek forward 5 seconds
            seek(Math.min(duration, currentTime + 5));
          }
          break;
        case "ArrowUp":
          e.preventDefault();
          setVolume(Math.min(1, volume + 0.1));
          break;
        case "ArrowDown":
          e.preventDefault();
          setVolume(Math.max(0, volume - 0.1));
          break;
        case "KeyM":
          toggleMute();
          break;
        case "KeyS":
          toggleShuffle();
          break;
        case "KeyR":
          toggleRepeat();
          break;
        case "KeyQ":
          toggleQueue();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    toggle,
    next,
    previous,
    seek,
    currentTime,
    duration,
    volume,
    setVolume,
    toggleMute,
    toggleShuffle,
    toggleRepeat,
    toggleQueue,
  ]);

  // Media Session API for OS integration
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;

    if (currentTrack) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artist,
        album: currentTrack.album || "",
        artwork: currentTrack.coverUrl
          ? [{ src: currentTrack.coverUrl, sizes: "300x300", type: "image/jpeg" }]
          : [],
      });
    }

    navigator.mediaSession.setActionHandler("play", play);
    navigator.mediaSession.setActionHandler("pause", pause);
    navigator.mediaSession.setActionHandler("previoustrack", previous);
    navigator.mediaSession.setActionHandler("nexttrack", next);
    navigator.mediaSession.setActionHandler("seekto", (details) => {
      if (details.seekTime !== undefined) {
        seek(details.seekTime);
      }
    });

    return () => {
      navigator.mediaSession.setActionHandler("play", null);
      navigator.mediaSession.setActionHandler("pause", null);
      navigator.mediaSession.setActionHandler("previoustrack", null);
      navigator.mediaSession.setActionHandler("nexttrack", null);
      navigator.mediaSession.setActionHandler("seekto", null);
    };
  }, [currentTrack, play, pause, previous, next, seek]);

  const handleSeek = useCallback(
    (time: number) => {
      seek(time);
    },
    [seek]
  );

  return {
    // State
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    repeatMode,
    shuffleMode,
    queue,
    queueIndex,
    isQueueOpen,

    // Controls
    play,
    pause,
    toggle,
    stop,
    next,
    previous,
    seek: handleSeek,

    // Volume
    setVolume,
    toggleMute,

    // Modes
    toggleShuffle,
    toggleRepeat,

    // Queue
    setQueue,
    addToQueue,
    removeFromQueue,
    clearQueue,
    playTrack,
    playFromQueue,
    toggleQueue,
  };
}
