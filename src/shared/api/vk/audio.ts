/**
 * VK Audio API (Unofficial)
 * =========================
 *
 * Audio API methods using Kate Mobile token.
 * The official Audio API is deprecated, but works with mobile app tokens.
 *
 * IMPORTANT: Audio URLs are valid for ~24 hours and contain user-specific tokens.
 * Do not cache or share audio URLs publicly.
 */

import { vkApi, getAudioToken } from "./client";
import type { VKAudio, VKAudioPlaylist, VKGetAudioResponse, VKGetPlaylistsResponse, VKSearchAudioResponse } from "./types";

export interface GetAudioOptions {
  ownerId?: number;
  albumId?: number;
  audioIds?: string[]; // format: "owner_id_audio_id"
  offset?: number;
  count?: number;
}

export interface SearchAudioOptions {
  query: string;
  autoComplete?: boolean;
  lyrics?: boolean;
  performerOnly?: boolean;
  sort?: 0 | 1 | 2; // 0 - by date, 1 - by duration, 2 - by popularity
  searchOwn?: boolean;
  offset?: number;
  count?: number;
}

export interface GetPlaylistsOptions {
  ownerId?: number;
  offset?: number;
  count?: number;
}

export interface GetRecommendationsOptions {
  targetAudio?: string; // format: "owner_id_audio_id"
  userId?: number;
  offset?: number;
  count?: number;
  shuffle?: boolean;
}

/**
 * Check if audio API is available
 */
export function isAudioAvailable(): boolean {
  return !!getAudioToken();
}

/**
 * Get audio tracks
 */
export async function get(options: GetAudioOptions = {}): Promise<VKGetAudioResponse> {
  const { ownerId, albumId, audioIds, offset = 0, count = 50 } = options;

  return vkApi<VKGetAudioResponse>(
    "audio.get",
    {
      owner_id: ownerId,
      album_id: albumId,
      audio_ids: audioIds?.join(","),
      offset,
      count,
    },
    { useAudioToken: true }
  );
}

/**
 * Get audio by ID
 */
export async function getById(audios: string[]): Promise<VKAudio[]> {
  // audios format: "owner_id_audio_id" or "owner_id_audio_id_access_key"
  return vkApi<VKAudio[]>(
    "audio.getById",
    {
      audios: audios.join(","),
    },
    { useAudioToken: true }
  );
}

/**
 * Search audio tracks
 */
export async function search(options: SearchAudioOptions): Promise<VKSearchAudioResponse> {
  const {
    query,
    autoComplete = true,
    lyrics = false,
    performerOnly = false,
    sort = 2,
    searchOwn = false,
    offset = 0,
    count = 50,
  } = options;

  return vkApi<VKSearchAudioResponse>(
    "audio.search",
    {
      q: query,
      auto_complete: autoComplete ? 1 : 0,
      lyrics: lyrics ? 1 : 0,
      performer_only: performerOnly ? 1 : 0,
      sort,
      search_own: searchOwn ? 1 : 0,
      offset,
      count,
    },
    { useAudioToken: true }
  );
}

/**
 * Get user/group playlists
 */
export async function getPlaylists(options: GetPlaylistsOptions = {}): Promise<VKGetPlaylistsResponse> {
  const { ownerId, offset = 0, count = 50 } = options;

  return vkApi<VKGetPlaylistsResponse>(
    "audio.getPlaylists",
    {
      owner_id: ownerId,
      offset,
      count,
    },
    { useAudioToken: true }
  );
}

/**
 * Get playlist by ID
 */
export async function getPlaylistById(
  ownerId: number,
  playlistId: number,
  accessKey?: string
): Promise<VKAudioPlaylist> {
  return vkApi<VKAudioPlaylist>(
    "audio.getPlaylistById",
    {
      owner_id: ownerId,
      playlist_id: playlistId,
      access_key: accessKey,
    },
    { useAudioToken: true }
  );
}

/**
 * Get audio tracks from playlist
 */
export async function getPlaylistAudios(
  ownerId: number,
  playlistId: number,
  options: { accessKey?: string; offset?: number; count?: number } = {}
): Promise<VKGetAudioResponse> {
  const { accessKey, offset = 0, count = 50 } = options;

  return vkApi<VKGetAudioResponse>(
    "audio.get",
    {
      owner_id: ownerId,
      album_id: playlistId,
      access_key: accessKey,
      offset,
      count,
    },
    { useAudioToken: true }
  );
}

/**
 * Get audio recommendations
 */
export async function getRecommendations(
  options: GetRecommendationsOptions = {}
): Promise<VKGetAudioResponse> {
  const { targetAudio, userId, offset = 0, count = 50, shuffle = false } = options;

  return vkApi<VKGetAudioResponse>(
    "audio.getRecommendations",
    {
      target_audio: targetAudio,
      user_id: userId,
      offset,
      count,
      shuffle: shuffle ? 1 : 0,
    },
    { useAudioToken: true }
  );
}

/**
 * Get popular audio tracks
 */
export async function getPopular(
  options: {
    onlyEng?: boolean;
    genreId?: number;
    offset?: number;
    count?: number;
  } = {}
): Promise<VKAudio[]> {
  const { onlyEng = false, genreId, offset = 0, count = 50 } = options;

  return vkApi<VKAudio[]>(
    "audio.getPopular",
    {
      only_eng: onlyEng ? 1 : 0,
      genre_id: genreId,
      offset,
      count,
    },
    { useAudioToken: true }
  );
}

/**
 * Add audio to user's library
 */
export async function add(
  audioId: number,
  ownerId: number,
  options: { accessKey?: string; groupId?: number; albumId?: number } = {}
): Promise<number> {
  const { accessKey, groupId, albumId } = options;

  return vkApi<number>(
    "audio.add",
    {
      audio_id: audioId,
      owner_id: ownerId,
      access_key: accessKey,
      group_id: groupId,
      album_id: albumId,
    },
    { useAudioToken: true }
  );
}

/**
 * Remove audio from user's library
 */
export async function remove(audioId: number, ownerId: number): Promise<1> {
  return vkApi<1>(
    "audio.delete",
    {
      audio_id: audioId,
      owner_id: ownerId,
    },
    { useAudioToken: true }
  );
}

/**
 * Restore deleted audio
 */
export async function restore(audioId: number, ownerId: number): Promise<VKAudio> {
  return vkApi<VKAudio>(
    "audio.restore",
    {
      audio_id: audioId,
      owner_id: ownerId,
    },
    { useAudioToken: true }
  );
}

/**
 * Reorder audio in user's library
 */
export async function reorder(
  audioId: number,
  ownerId: number,
  options: { before?: number; after?: number } = {}
): Promise<1> {
  const { before, after } = options;

  return vkApi<1>(
    "audio.reorder",
    {
      audio_id: audioId,
      owner_id: ownerId,
      before,
      after,
    },
    { useAudioToken: true }
  );
}

/**
 * Get audio upload server
 */
export async function getUploadServer(): Promise<{ upload_url: string }> {
  return vkApi<{ upload_url: string }>("audio.getUploadServer", {}, { useAudioToken: true });
}

/**
 * Add audio to playlist
 */
export async function addToPlaylist(
  ownerId: number,
  playlistId: number,
  audioIds: string[] // format: "owner_id_audio_id"
): Promise<Array<{ audio_id: number }>> {
  return vkApi<Array<{ audio_id: number }>>(
    "audio.addToPlaylist",
    {
      owner_id: ownerId,
      playlist_id: playlistId,
      audio_ids: audioIds.join(","),
    },
    { useAudioToken: true }
  );
}

/**
 * Create playlist
 */
export async function createPlaylist(
  ownerId: number,
  title: string,
  options: { description?: string } = {}
): Promise<VKAudioPlaylist> {
  const { description } = options;

  return vkApi<VKAudioPlaylist>(
    "audio.createPlaylist",
    {
      owner_id: ownerId,
      title,
      description,
    },
    { useAudioToken: true }
  );
}

/**
 * Edit playlist
 */
export async function editPlaylist(
  ownerId: number,
  playlistId: number,
  options: { title?: string; description?: string } = {}
): Promise<1> {
  const { title, description } = options;

  return vkApi<1>(
    "audio.editPlaylist",
    {
      owner_id: ownerId,
      playlist_id: playlistId,
      title,
      description,
    },
    { useAudioToken: true }
  );
}

/**
 * Delete playlist
 */
export async function deletePlaylist(ownerId: number, playlistId: number): Promise<1> {
  return vkApi<1>(
    "audio.deletePlaylist",
    {
      owner_id: ownerId,
      playlist_id: playlistId,
    },
    { useAudioToken: true }
  );
}

/**
 * Follow (add) playlist to user's library
 */
export async function followPlaylist(
  ownerId: number,
  playlistId: number,
  accessKey?: string
): Promise<{ playlist_id: number }> {
  return vkApi<{ playlist_id: number }>(
    "audio.followPlaylist",
    {
      owner_id: ownerId,
      playlist_id: playlistId,
      access_key: accessKey,
    },
    { useAudioToken: true }
  );
}

/**
 * Get lyrics for audio
 */
export async function getLyrics(lyricsId: number): Promise<{ lyrics_id: number; text: string }> {
  return vkApi<{ lyrics_id: number; text: string }>(
    "audio.getLyrics",
    {
      lyrics_id: lyricsId,
    },
    { useAudioToken: true }
  );
}

/**
 * Set broadcast (music status)
 */
export async function setBroadcast(
  audio?: string, // format: "owner_id_audio_id"
  targetIds?: number[]
): Promise<number[]> {
  return vkApi<number[]>(
    "audio.setBroadcast",
    {
      audio,
      target_ids: targetIds?.join(","),
    },
    { useAudioToken: true }
  );
}

/**
 * Get audio genres
 */
export const AUDIO_GENRES: Record<number, string> = {
  1: "Rock",
  2: "Pop",
  3: "Rap & Hip-Hop",
  4: "Easy Listening",
  5: "House & Dance",
  6: "Instrumental",
  7: "Metal",
  8: "Alternative",
  9: "Dubstep",
  10: "Jazz & Blues",
  11: "Drum & Bass",
  12: "Trance",
  13: "Chanson",
  14: "Ethnic",
  15: "Acoustic & Vocal",
  16: "Reggae",
  17: "Classical",
  18: "Indie Pop",
  19: "Speech",
  21: "Electropop & Disco",
  22: "Other",
};
