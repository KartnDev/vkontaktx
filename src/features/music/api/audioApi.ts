/**
 * VK Audio API (Unofficial)
 *
 * IMPORTANT: VK has closed their official Audio API.
 * This file contains mock data for UI development.
 * Real implementation will use EasyVK-AudioAPI or similar library.
 */

import type {
  Track,
  Playlist,
  AudioSearchParams,
  AudioGetParams,
  AudioApiResponse,
} from "../types";

// Mock data for development
export const MOCK_TRACKS: Track[] = [
  {
    id: "1",
    title: "Starlight",
    artist: "Muse",
    album: "Black Holes and Revelations",
    duration: 240,
    coverUrl: "https://picsum.photos/seed/album1/300/300",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  },
  {
    id: "2",
    title: "Do I Wanna Know?",
    artist: "Arctic Monkeys",
    album: "AM",
    duration: 272,
    coverUrl: "https://picsum.photos/seed/album2/300/300",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  },
  {
    id: "3",
    title: "Take Me Out",
    artist: "Franz Ferdinand",
    album: "Franz Ferdinand",
    duration: 237,
    coverUrl: "https://picsum.photos/seed/album3/300/300",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  },
  {
    id: "4",
    title: "Somebody Told Me",
    artist: "The Killers",
    album: "Hot Fuss",
    duration: 197,
    coverUrl: "https://picsum.photos/seed/album4/300/300",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
  },
  {
    id: "5",
    title: "Reptilia",
    artist: "The Strokes",
    album: "Room on Fire",
    duration: 213,
    coverUrl: "https://picsum.photos/seed/album5/300/300",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
  },
  {
    id: "6",
    title: "Seven Nation Army",
    artist: "The White Stripes",
    album: "Elephant",
    duration: 232,
    coverUrl: "https://picsum.photos/seed/album6/300/300",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
  },
  {
    id: "7",
    title: "Hysteria",
    artist: "Muse",
    album: "Absolution",
    duration: 227,
    coverUrl: "https://picsum.photos/seed/album7/300/300",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
  },
  {
    id: "8",
    title: "Fluorescent Adolescent",
    artist: "Arctic Monkeys",
    album: "Favourite Worst Nightmare",
    duration: 183,
    coverUrl: "https://picsum.photos/seed/album8/300/300",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
  },
];

export const MOCK_PLAYLISTS: Playlist[] = [
  {
    id: "1",
    title: "Rock Classics",
    description: "Best rock songs of all time",
    coverUrl: "https://picsum.photos/seed/playlist1/300/300",
    tracks: MOCK_TRACKS.slice(0, 4),
    trackCount: 4,
  },
  {
    id: "2",
    title: "Indie Vibes",
    description: "Chill indie music",
    coverUrl: "https://picsum.photos/seed/playlist2/300/300",
    tracks: MOCK_TRACKS.slice(4),
    trackCount: 4,
  },
];

/**
 * Audio API class for VK music operations
 * Currently returns mock data. Replace with real API calls later.
 */
export class AudioApi {
  /**
   * Search for audio tracks
   * @param params - Search parameters
   */
  static async search(
    params: AudioSearchParams
  ): Promise<AudioApiResponse<Track[]>> {
    // TODO: Implement real API call with EasyVK-AudioAPI
    // For now, return filtered mock data
    const { query, offset = 0, count = 20 } = params;

    const filtered = MOCK_TRACKS.filter(
      (track) =>
        track.title.toLowerCase().includes(query.toLowerCase()) ||
        track.artist.toLowerCase().includes(query.toLowerCase())
    );

    return {
      success: true,
      data: filtered.slice(offset, offset + count),
    };
  }

  /**
   * Get audio tracks
   * @param params - Get parameters
   */
  static async get(
    params: AudioGetParams = {}
  ): Promise<AudioApiResponse<Track[]>> {
    // TODO: Implement real API call with EasyVK-AudioAPI
    const { offset = 0, count = 20 } = params;

    return {
      success: true,
      data: MOCK_TRACKS.slice(offset, offset + count),
    };
  }

  /**
   * Get playlists
   */
  static async getPlaylists(): Promise<AudioApiResponse<Playlist[]>> {
    // TODO: Implement real API call
    return {
      success: true,
      data: MOCK_PLAYLISTS,
    };
  }

  /**
   * Get playlist by ID
   * @param playlistId - Playlist ID
   */
  static async getPlaylist(
    playlistId: string
  ): Promise<AudioApiResponse<Playlist>> {
    // TODO: Implement real API call
    const playlist = MOCK_PLAYLISTS.find((p) => p.id === playlistId);

    if (!playlist) {
      return {
        success: false,
        error: "Playlist not found",
      };
    }

    return {
      success: true,
      data: playlist,
    };
  }

  /**
   * Get audio URL for a track
   * VK audio URLs expire, so we need to fetch them before playback
   * @param track - Track to get URL for
   */
  static async getAudioUrl(track: Track): Promise<AudioApiResponse<string>> {
    // TODO: Implement real API call with EasyVK-AudioAPI
    // VK audio URLs are encrypted and expire, requiring special handling

    if (track.url) {
      return {
        success: true,
        data: track.url,
      };
    }

    return {
      success: false,
      error: "Audio URL not available",
    };
  }

  /**
   * Add track to user's library
   * @param track - Track to add
   */
  static async addToLibrary(track: Track): Promise<AudioApiResponse<boolean>> {
    // TODO: Implement real API call
    console.log("Adding to library:", track.title);
    return {
      success: true,
      data: true,
    };
  }

  /**
   * Remove track from user's library
   * @param track - Track to remove
   */
  static async removeFromLibrary(
    track: Track
  ): Promise<AudioApiResponse<boolean>> {
    // TODO: Implement real API call
    console.log("Removing from library:", track.title);
    return {
      success: true,
      data: true,
    };
  }
}

// Export mock data for direct use in development
export { MOCK_TRACKS as mockTracks, MOCK_PLAYLISTS as mockPlaylists };
