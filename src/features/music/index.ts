/**
 * MUSIC FEATURE MODULE
 * ====================
 *
 * This module handles all VK music functionality:
 * - Music player bar (bottom panel)
 * - Playlists management
 * - Audio library
 * - Search music
 * - Album art
 * - Playback controls (play, pause, next, prev, shuffle, repeat)
 * - Volume control
 * - Progress bar / seek
 * - Queue management
 * - Background playback (via Tauri)
 *
 * Structure:
 * - components/  - UI components (PlayerBar, TrackList, AlbumArt, etc.)
 * - hooks/       - Custom hooks (usePlayer, usePlaylist, useAudio)
 * - api/         - VK Audio API calls (unofficial)
 * - store/       - Player state (Zustand)
 * - types/       - TypeScript types
 * - utils/       - Utility functions
 *
 * IMPORTANT: Uses EasyVK-AudioAPI or similar for VK audio access
 */

// Components
export { MusicPlayer } from "./components/MusicPlayer";
export { TrackInfo } from "./components/TrackInfo";
export { PlayerControls } from "./components/PlayerControls";
export { ProgressBar } from "./components/ProgressBar";
export { VolumeControl } from "./components/VolumeControl";
export { TrackItem } from "./components/TrackItem";
export { TrackList } from "./components/TrackList";
export { QueuePanel } from "./components/QueuePanel";

// Hooks
export { usePlayer } from "./hooks/usePlayer";
export { useAudio } from "./hooks/useAudio";
export { useQueue } from "./hooks/useQueue";
export { usePlaylist } from "./hooks/usePlaylist";

// Store
export { usePlayerStore } from "./store/playerStore";

// API
export { AudioApi, MOCK_TRACKS, MOCK_PLAYLISTS } from "./api/audioApi";

// Types
export type {
  Track,
  Playlist,
  RepeatMode,
  ShuffleMode,
  PlayerState,
  PlayerActions,
  PlayerStore,
  AudioSearchParams,
  AudioGetParams,
  AudioApiResponse,
} from "./types";

// Utils
export { formatTime, formatTimeLong, parseTime } from "./utils/formatTime";
