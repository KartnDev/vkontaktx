/**
 * Audio Hook
 * ==========
 *
 * React hook for VK audio (music).
 * Uses unofficial Audio API through Kate Mobile token.
 */

import { useState, useCallback, useRef, useEffect } from "react";
import { audioApi, isAudioAvailable } from "../vk";
import type { VKAudio, VKAudioPlaylist, VKGetAudioResponse, VKGetPlaylistsResponse } from "../vk/types";

// Check if we're in mock mode
const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export interface UseAudioOptions {
  /** Owner ID (user or group, negative for groups) */
  ownerId?: number;
  /** Playlist ID */
  playlistId?: number;
  /** Number of tracks per page */
  pageSize?: number;
  /** Auto-fetch on mount */
  autoFetch?: boolean;
}

export interface UseAudioReturn {
  /** List of audio tracks */
  tracks: VKAudio[];
  /** List of playlists */
  playlists: VKAudioPlaylist[];
  /** Whether there are more tracks to load */
  hasMore: boolean;
  /** Whether audio API is available */
  isAvailable: boolean;
  /** Whether initial data is loading */
  isLoading: boolean;
  /** Whether more data is being fetched */
  isFetchingMore: boolean;
  /** Error message */
  error: string | null;
  /** Fetch audio tracks (resets pagination) */
  fetch: () => Promise<void>;
  /** Fetch more tracks */
  fetchMore: () => Promise<void>;
  /** Fetch playlists */
  fetchPlaylists: () => Promise<void>;
  /** Search audio tracks */
  search: (query: string) => Promise<VKAudio[]>;
  /** Add track to library */
  addToLibrary: (audio: VKAudio) => Promise<boolean>;
  /** Remove track from library */
  removeFromLibrary: (audio: VKAudio) => Promise<boolean>;
  /** Get recommendations */
  getRecommendations: (targetAudio?: VKAudio) => Promise<VKAudio[]>;
  /** Get popular tracks */
  getPopular: (genreId?: number) => Promise<VKAudio[]>;
}

/**
 * Hook for VK audio
 */
export function useAudio(options: UseAudioOptions = {}): UseAudioReturn {
  const { ownerId, playlistId, pageSize = 50, autoFetch = true } = options;

  const [tracks, setTracks] = useState<VKAudio[]>([]);
  const [playlists, setPlaylists] = useState<VKAudioPlaylist[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const offsetRef = useRef(0);
  const totalCountRef = useRef(0);

  const isAvailable = USE_MOCK || isAudioAvailable();

  // Fetch audio tracks
  const fetch = useCallback(async () => {
    if (!isAvailable) {
      setError("Audio API is not available. Please login with Kate Mobile token.");
      return;
    }

    setIsLoading(true);
    setError(null);
    offsetRef.current = 0;

    try {
      let data: VKGetAudioResponse;

      if (USE_MOCK) {
        const { getMockAudio } = await import("../mock/data");
        data = getMockAudio(0, pageSize);
      } else {
        if (playlistId) {
          data = await audioApi.getPlaylistAudios(ownerId || 0, playlistId, {
            offset: 0,
            count: pageSize,
          });
        } else {
          data = await audioApi.get({
            ownerId,
            offset: 0,
            count: pageSize,
          });
        }
      }

      setTracks(data.items);
      totalCountRef.current = data.count;
      setHasMore(data.count > pageSize);
      offsetRef.current = pageSize;
    } catch (err) {
      console.error("Failed to fetch audio:", err);
      setError(err instanceof Error ? err.message : "Failed to load audio");
    } finally {
      setIsLoading(false);
    }
  }, [isAvailable, ownerId, playlistId, pageSize]);

  // Fetch more tracks
  const fetchMore = useCallback(async () => {
    if (!isAvailable || !hasMore || isFetchingMore) return;

    setIsFetchingMore(true);
    setError(null);

    try {
      let data: VKGetAudioResponse;

      if (USE_MOCK) {
        const { getMockAudio } = await import("../mock/data");
        data = getMockAudio(offsetRef.current, pageSize);
      } else {
        if (playlistId) {
          data = await audioApi.getPlaylistAudios(ownerId || 0, playlistId, {
            offset: offsetRef.current,
            count: pageSize,
          });
        } else {
          data = await audioApi.get({
            ownerId,
            offset: offsetRef.current,
            count: pageSize,
          });
        }
      }

      setTracks((prev) => [...prev, ...data.items]);
      setHasMore(offsetRef.current + pageSize < data.count);
      offsetRef.current += pageSize;
    } catch (err) {
      console.error("Failed to fetch more audio:", err);
      setError(err instanceof Error ? err.message : "Failed to load more audio");
    } finally {
      setIsFetchingMore(false);
    }
  }, [isAvailable, hasMore, isFetchingMore, ownerId, playlistId, pageSize]);

  // Fetch playlists
  const fetchPlaylists = useCallback(async () => {
    if (!isAvailable) return;

    try {
      let data: VKGetPlaylistsResponse;

      if (USE_MOCK) {
        const { getMockPlaylists } = await import("../mock/data");
        data = getMockPlaylists();
      } else {
        data = await audioApi.getPlaylists({ ownerId });
      }

      setPlaylists(data.items);
    } catch (err) {
      console.error("Failed to fetch playlists:", err);
    }
  }, [isAvailable, ownerId]);

  // Search audio
  const search = useCallback(
    async (query: string): Promise<VKAudio[]> => {
      if (!isAvailable || !query.trim()) return [];

      try {
        if (USE_MOCK) {
          const { searchMockAudio } = await import("../mock/data");
          return searchMockAudio(query);
        }

        const data = await audioApi.search({
          query,
          count: pageSize,
        });

        return data.items;
      } catch (err) {
        console.error("Failed to search audio:", err);
        return [];
      }
    },
    [isAvailable, pageSize]
  );

  // Add to library
  const addToLibrary = useCallback(
    async (audio: VKAudio): Promise<boolean> => {
      if (!isAvailable || USE_MOCK) return false;

      try {
        await audioApi.add(audio.id, audio.owner_id, {
          accessKey: audio.access_key,
        });
        return true;
      } catch (err) {
        console.error("Failed to add audio:", err);
        return false;
      }
    },
    [isAvailable]
  );

  // Remove from library
  const removeFromLibrary = useCallback(
    async (audio: VKAudio): Promise<boolean> => {
      if (!isAvailable || USE_MOCK) return false;

      try {
        await audioApi.remove(audio.id, audio.owner_id);
        setTracks((prev) => prev.filter((t) => t.id !== audio.id));
        return true;
      } catch (err) {
        console.error("Failed to remove audio:", err);
        return false;
      }
    },
    [isAvailable]
  );

  // Get recommendations
  const getRecommendations = useCallback(
    async (targetAudio?: VKAudio): Promise<VKAudio[]> => {
      if (!isAvailable) return [];

      try {
        if (USE_MOCK) {
          const { getMockAudio } = await import("../mock/data");
          return getMockAudio(0, 20).items;
        }

        const data = await audioApi.getRecommendations({
          targetAudio: targetAudio ? `${targetAudio.owner_id}_${targetAudio.id}` : undefined,
          count: 50,
        });

        return data.items;
      } catch (err) {
        console.error("Failed to get recommendations:", err);
        return [];
      }
    },
    [isAvailable]
  );

  // Get popular tracks
  const getPopular = useCallback(
    async (genreId?: number): Promise<VKAudio[]> => {
      if (!isAvailable) return [];

      try {
        if (USE_MOCK) {
          const { getMockAudio } = await import("../mock/data");
          return getMockAudio(0, 20).items;
        }

        return await audioApi.getPopular({ genreId, count: 50 });
      } catch (err) {
        console.error("Failed to get popular:", err);
        return [];
      }
    },
    [isAvailable]
  );

  // Auto-fetch on mount
  useEffect(() => {
    if (autoFetch && isAvailable) {
      fetch();
      fetchPlaylists();
    }
  }, [autoFetch, isAvailable, fetch, fetchPlaylists]);

  return {
    tracks,
    playlists,
    hasMore,
    isAvailable,
    isLoading,
    isFetchingMore,
    error,
    fetch,
    fetchMore,
    fetchPlaylists,
    search,
    addToLibrary,
    removeFromLibrary,
    getRecommendations,
    getPopular,
  };
}
