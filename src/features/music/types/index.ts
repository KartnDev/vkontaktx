/**
 * Music Player Types
 */

export interface Track {
  id: string;
  title: string;
  artist: string;
  album?: string;
  duration: number; // in seconds
  coverUrl?: string;
  url?: string; // audio stream URL (filled when available)
  ownerId?: number; // VK owner ID
  accessKey?: string; // VK access key for audio
}

export interface Playlist {
  id: string;
  title: string;
  description?: string;
  coverUrl?: string;
  ownerId?: number;
  tracks: Track[];
  trackCount: number;
}

export type RepeatMode = "off" | "all" | "one";

export type ShuffleMode = "off" | "on";

export interface PlayerState {
  // Current playback
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;

  // Queue
  queue: Track[];
  queueIndex: number;
  originalQueue: Track[]; // for restoring after shuffle

  // Modes
  repeatMode: RepeatMode;
  shuffleMode: ShuffleMode;

  // UI state
  isQueueOpen: boolean;
}

export interface PlayerActions {
  // Playback controls
  play: () => void;
  pause: () => void;
  toggle: () => void;
  stop: () => void;
  next: () => void;
  previous: () => void;
  seek: (time: number) => void;

  // Volume
  setVolume: (volume: number) => void;
  toggleMute: () => void;

  // Queue management
  setQueue: (tracks: Track[], startIndex?: number, autoPlay?: boolean) => void;
  addToQueue: (track: Track) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  playTrack: (track: Track) => void;
  playFromQueue: (index: number) => void;

  // Modes
  toggleShuffle: () => void;
  toggleRepeat: () => void;

  // Internal state updates
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setCurrentTrack: (track: Track | null) => void;

  // UI
  toggleQueue: () => void;
}

export type PlayerStore = PlayerState & PlayerActions;

// API types
export interface AudioSearchParams {
  query: string;
  offset?: number;
  count?: number;
}

export interface AudioGetParams {
  ownerId?: number;
  albumId?: number;
  audioIds?: string[];
  offset?: number;
  count?: number;
}

export interface AudioApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
