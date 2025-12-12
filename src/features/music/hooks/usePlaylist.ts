/**
 * usePlaylist - Hook for playlist management
 */

import { useState, useCallback, useEffect } from "react";
import { AudioApi } from "../api/audioApi";
import { usePlayerStore } from "../store/playerStore";
import type { Playlist, Track } from "../types";

export function usePlaylist(playlistId?: string) {
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { setQueue } = usePlayerStore();

  // Load single playlist
  const loadPlaylist = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await AudioApi.getPlaylist(id);
      if (response.success && response.data) {
        setPlaylist(response.data);
      } else {
        setError(response.error || "Failed to load playlist");
      }
    } catch (err) {
      setError("Failed to load playlist");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load all playlists
  const loadPlaylists = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await AudioApi.getPlaylists();
      if (response.success && response.data) {
        setPlaylists(response.data);
      } else {
        setError(response.error || "Failed to load playlists");
      }
    } catch (err) {
      setError("Failed to load playlists");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load playlist on mount if ID provided
  useEffect(() => {
    if (playlistId) {
      loadPlaylist(playlistId);
    }
  }, [playlistId, loadPlaylist]);

  // Play entire playlist
  const playPlaylist = useCallback(
    (startIndex = 0) => {
      if (playlist && playlist.tracks.length > 0) {
        setQueue(playlist.tracks, startIndex);
      }
    },
    [playlist, setQueue]
  );

  // Play specific track from playlist
  const playTrackFromPlaylist = useCallback(
    (track: Track) => {
      if (!playlist) return;

      const index = playlist.tracks.findIndex((t) => t.id === track.id);
      if (index !== -1) {
        setQueue(playlist.tracks, index);
      }
    },
    [playlist, setQueue]
  );

  // Shuffle play playlist
  const shufflePlay = useCallback(() => {
    if (playlist && playlist.tracks.length > 0) {
      const randomIndex = Math.floor(Math.random() * playlist.tracks.length);
      // Enable shuffle mode and start playing
      usePlayerStore.setState({ shuffleMode: "on" });
      setQueue(playlist.tracks, randomIndex);
    }
  }, [playlist, setQueue]);

  return {
    playlist,
    playlists,
    isLoading,
    error,

    // Actions
    loadPlaylist,
    loadPlaylists,
    playPlaylist,
    playTrackFromPlaylist,
    shufflePlay,

    // Helpers
    trackCount: playlist?.tracks.length || 0,
    hasPlaylist: !!playlist,
    isEmpty: !playlist || playlist.tracks.length === 0,
  };
}
