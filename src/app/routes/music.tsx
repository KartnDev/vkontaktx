import { useState, useEffect, useCallback } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search,
  Play,
  Pause,
  Heart,
  MoreHorizontal,
  Music,
  ListMusic,
  Clock,
  Shuffle,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { usePlayerStore } from "@/features/music/store/playerStore";
import { formatTime } from "@/features/music/utils/formatTime";
import { useVKAuth } from "@/shared/api/hooks/useVKAuth";
import * as audioApi from "@/shared/api/vk/audio";
import type { VKAudio, VKAudioPlaylist } from "@/shared/api/vk/types";
import type { Track } from "@/features/music/types";

/**
 * Transform VK audio to our Track type
 */
function vkAudioToTrack(audio: VKAudio): Track {
  // Get cover URL from album if available
  let coverUrl: string | undefined;
  if (audio.album?.thumb) {
    coverUrl =
      audio.album.thumb.photo_300 ||
      audio.album.thumb.photo_270 ||
      audio.album.thumb.photo_135 ||
      audio.album.thumb.photo_68;
  }

  return {
    id: `${audio.owner_id}_${audio.id}`,
    title: audio.title,
    artist: audio.artist,
    album: audio.album?.title,
    duration: audio.duration,
    coverUrl,
    url: audio.url || undefined,
    ownerId: audio.owner_id,
    accessKey: audio.access_key,
  };
}

/**
 * Full-screen Music Page
 * Complete music library with playlists and controls
 */
export function MusicPage() {
  const { currentTrack, isPlaying, setQueue, playTrack } = usePlayerStore();
  const { isAuthenticated, isLoading: isAuthLoading, logout, getAuthUrl } = useVKAuth();

  // State for tracks
  const [tracks, setTracks] = useState<Track[]>([]);
  const [playlists, setPlaylists] = useState<VKAudioPlaylist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  // Load user's audio when auth is ready
  useEffect(() => {
    // Wait for auth to initialize
    if (isAuthLoading) return;

    // Load music if authenticated
    if (isAuthenticated) {
      loadMyMusic();
    } else {
      setIsLoading(false);
      setError("Для доступа к музыке необходимо авторизоваться");
    }
  }, [isAuthLoading, isAuthenticated]);

  const loadMyMusic = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Check if audio API is available
      if (!audioApi.isAudioAvailable()) {
        setError("Для доступа к музыке требуется авторизация с правами audio");
        setIsLoading(false);
        return;
      }

      // Load user's audio
      const response = await audioApi.get({ count: 100 });
      const transformedTracks = response.items.map(vkAudioToTrack);
      setTracks(transformedTracks);

      // Also load playlists
      try {
        const playlistsResponse = await audioApi.getPlaylists({ count: 50 });
        setPlaylists(playlistsResponse.items);
      } catch (e) {
        console.warn("Failed to load playlists:", e);
      }
    } catch (e) {
      console.error("Failed to load audio:", e);
      setError(e instanceof Error ? e.message : "Не удалось загрузить музыку");
    } finally {
      setIsLoading(false);
    }
  };

  // Search handler
  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim()) {
      loadMyMusic();
      return;
    }

    setIsSearching(true);
    setError(null);

    try {
      const response = await audioApi.search({
        query: searchQuery,
        count: 100,
      });
      const transformedTracks = response.items.map(vkAudioToTrack);
      setTracks(transformedTracks);
    } catch (e) {
      console.error("Search failed:", e);
      setError(e instanceof Error ? e.message : "Ошибка поиска");
    } finally {
      setIsSearching(false);
    }
  }, [searchQuery]);

  // Handle search on Enter
  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  // Play track handler
  const handlePlayTrack = (track: Track, index: number) => {
    // Set queue with all tracks and start from this index
    setQueue(tracks, index);
  };

  // Shuffle all handler
  const handleShuffleAll = () => {
    if (tracks.length === 0) return;
    const randomIndex = Math.floor(Math.random() * tracks.length);
    usePlayerStore.setState({ shuffleMode: "on" });
    setQueue(tracks, randomIndex);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h1 className="text-2xl font-bold">Музыка</h1>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Поиск музыки..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearchKeyDown}
          />
          {isSearching && (
            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground animate-spin" />
          )}
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="my-music" className="flex-1 flex flex-col">
        <TabsList className="w-fit mx-4 mt-4">
          <TabsTrigger value="my-music" className="gap-2">
            <Music className="size-4" />
            Моя музыка
          </TabsTrigger>
          <TabsTrigger value="playlists" className="gap-2">
            <ListMusic className="size-4" />
            Плейлисты
          </TabsTrigger>
          <TabsTrigger value="recent" className="gap-2">
            <Clock className="size-4" />
            Недавние
          </TabsTrigger>
        </TabsList>

        <TabsContent value="my-music" className="flex-1 mt-0">
          <ScrollArea className="h-full">
            <div className="p-4 space-y-1">
              {/* Error state */}
              {error && (
                <div className="flex flex-col gap-3 p-4 rounded-lg bg-destructive/10 text-destructive mb-4">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="size-5 shrink-0" />
                    <div className="flex-1">
                      <p className="font-medium">Ошибка загрузки</p>
                      <p className="text-sm opacity-80">{error}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-8">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={loadMyMusic}
                    >
                      Повторить
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        // Re-auth to get fresh token with audio permissions
                        logout();
                        window.open(getAuthUrl(), "_blank");
                      }}
                    >
                      Переавторизоваться
                    </Button>
                  </div>
                  <p className="text-xs opacity-60 ml-8">
                    Если ошибка повторяется, попробуйте переавторизоваться. VK требует специальный токен для доступа к музыке.
                  </p>
                </div>
              )}

              {/* Loading state */}
              {isLoading && (
                <div className="space-y-2">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-3 p-2">
                      <Skeleton className="w-8 h-4" />
                      <div className="flex-1 space-y-1">
                        <Skeleton className="h-4 w-48" />
                        <Skeleton className="h-3 w-32" />
                      </div>
                      <Skeleton className="w-12 h-4" />
                    </div>
                  ))}
                </div>
              )}

              {/* Loaded state */}
              {!isLoading && !error && (
                <>
                  {/* Shuffle all button */}
                  {tracks.length > 0 && (
                    <Button
                      variant="outline"
                      className="mb-4 gap-2"
                      onClick={handleShuffleAll}
                    >
                      <Shuffle className="size-4" />
                      Перемешать все
                    </Button>
                  )}

                  {/* Empty state */}
                  {tracks.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                      <Music className="size-12 mb-4 opacity-50" />
                      <p className="text-lg font-medium">Музыка не найдена</p>
                      <p className="text-sm">
                        {searchQuery
                          ? "Попробуйте другой запрос"
                          : "Добавьте треки в свою библиотеку"}
                      </p>
                    </div>
                  )}

                  {/* Track list */}
                  {tracks.map((track, i) => (
                    <TrackItem
                      key={track.id}
                      index={i + 1}
                      track={track}
                      isActive={currentTrack?.id === track.id}
                      isPlaying={currentTrack?.id === track.id && isPlaying}
                      onPlay={() => handlePlayTrack(track, i)}
                    />
                  ))}
                </>
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="playlists" className="flex-1 mt-0">
          <ScrollArea className="h-full">
            <div className="p-4">
              {isLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <Skeleton className="aspect-square rounded-lg" />
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  ))}
                </div>
              ) : playlists.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <ListMusic className="size-12 mb-4 opacity-50" />
                  <p className="text-lg font-medium">Нет плейлистов</p>
                  <p className="text-sm">Создайте плейлист или подпишитесь на чужие</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {playlists.map((playlist) => (
                    <PlaylistCard key={playlist.id} playlist={playlist} />
                  ))}
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="recent" className="flex-1 mt-0">
          <div className="p-4">
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Clock className="size-12 mb-4 opacity-50" />
              <p className="text-lg font-medium">История прослушивания</p>
              <p className="text-sm">Недавно прослушанные треки появятся здесь</p>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface TrackItemProps {
  index: number;
  track: Track;
  isActive?: boolean;
  isPlaying?: boolean;
  onPlay: () => void;
}

function TrackItem({ index, track, isActive, isPlaying, onPlay }: TrackItemProps) {
  return (
    <div
      className={`flex items-center gap-3 p-2 rounded-md hover:bg-accent group cursor-pointer ${
        isActive ? "bg-accent" : ""
      }`}
      onClick={onPlay}
    >
      {/* Index / Play indicator */}
      <div className="w-8 flex items-center justify-center">
        {isActive && isPlaying ? (
          <div className="flex items-center gap-0.5">
            <span className="w-1 h-3 bg-primary rounded-full animate-pulse" />
            <span className="w-1 h-4 bg-primary rounded-full animate-pulse delay-75" />
            <span className="w-1 h-2 bg-primary rounded-full animate-pulse delay-150" />
          </div>
        ) : (
          <>
            <span className="text-sm text-muted-foreground group-hover:hidden">
              {index}
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              className="hidden group-hover:flex size-8"
              onClick={(e) => {
                e.stopPropagation();
                onPlay();
              }}
            >
              {isPlaying ? <Pause className="size-4" /> : <Play className="size-4" />}
            </Button>
          </>
        )}
      </div>

      {/* Cover */}
      {track.coverUrl && (
        <div className="w-10 h-10 rounded bg-muted overflow-hidden shrink-0">
          <img
            src={track.coverUrl}
            alt={track.album || track.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Track info */}
      <div className="flex-1 min-w-0">
        <p className={`font-medium truncate ${isActive ? "text-primary" : ""}`}>
          {track.title}
        </p>
        <p className="text-sm text-muted-foreground truncate">{track.artist}</p>
      </div>

      {/* Actions */}
      <Button
        variant="ghost"
        size="icon-sm"
        className="opacity-0 group-hover:opacity-100"
        onClick={(e) => e.stopPropagation()}
      >
        <Heart className="size-4" />
      </Button>

      {/* Duration */}
      <span className="text-sm text-muted-foreground w-12 text-right tabular-nums">
        {formatTime(track.duration)}
      </span>

      <Button
        variant="ghost"
        size="icon-sm"
        className="opacity-0 group-hover:opacity-100"
        onClick={(e) => e.stopPropagation()}
      >
        <MoreHorizontal className="size-4" />
      </Button>
    </div>
  );
}

interface PlaylistCardProps {
  playlist: VKAudioPlaylist;
}

function PlaylistCard({ playlist }: PlaylistCardProps) {
  // Get playlist cover
  const coverUrl =
    playlist.photo?.photo_300 ||
    playlist.photo?.photo_270 ||
    playlist.thumbs?.[0]?.photo_300 ||
    playlist.thumbs?.[0]?.photo_270;

  return (
    <div className="group cursor-pointer">
      <div className="aspect-square rounded-lg bg-muted overflow-hidden relative">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={playlist.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ListMusic className="size-12 text-muted-foreground" />
          </div>
        )}
        {/* Play overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <Button size="icon" className="rounded-full">
            <Play className="size-5 ml-0.5" />
          </Button>
        </div>
      </div>
      <h3 className="font-medium mt-2 truncate">{playlist.title}</h3>
      <p className="text-sm text-muted-foreground">
        {playlist.count} {playlist.count === 1 ? "трек" : "треков"}
      </p>
    </div>
  );
}
