import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
} from "lucide-react";
import { usePlayerStore } from "@/features/music/store/playerStore";

/**
 * Full-screen Music Page
 * Complete music library with playlists and controls
 */
export function MusicPage() {
  const { currentTrack, isPlaying, toggle: togglePlay } = usePlayerStore();

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h1 className="text-2xl font-bold">Music</h1>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input placeholder="Search music..." className="pl-9" />
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="my-music" className="flex-1 flex flex-col">
        <TabsList className="w-fit mx-4 mt-4">
          <TabsTrigger value="my-music" className="gap-2">
            <Music className="size-4" />
            My Music
          </TabsTrigger>
          <TabsTrigger value="playlists" className="gap-2">
            <ListMusic className="size-4" />
            Playlists
          </TabsTrigger>
          <TabsTrigger value="recent" className="gap-2">
            <Clock className="size-4" />
            Recent
          </TabsTrigger>
        </TabsList>

        <TabsContent value="my-music" className="flex-1 mt-0">
          <ScrollArea className="h-full">
            <div className="p-4 space-y-1">
              {/* Shuffle all button */}
              <Button variant="outline" className="mb-4 gap-2">
                <Shuffle className="size-4" />
                Shuffle All
              </Button>

              {/* Track list */}
              {Array.from({ length: 20 }).map((_, i) => (
                <TrackItem
                  key={i}
                  index={i + 1}
                  title={`Track ${i + 1}`}
                  artist={`Artist ${(i % 5) + 1}`}
                  duration="3:45"
                  isPlaying={currentTrack?.id === String(i) && isPlaying}
                  onPlay={() => togglePlay()}
                />
              ))}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="playlists" className="flex-1 mt-0">
          <div className="p-4">
            <p className="text-muted-foreground">Your playlists will appear here</p>
          </div>
        </TabsContent>

        <TabsContent value="recent" className="flex-1 mt-0">
          <div className="p-4">
            <p className="text-muted-foreground">Recently played tracks will appear here</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface TrackItemProps {
  index: number;
  title: string;
  artist: string;
  duration: string;
  isPlaying?: boolean;
  onPlay: () => void;
}

function TrackItem({ index, title, artist, duration, isPlaying, onPlay }: TrackItemProps) {
  return (
    <div className="flex items-center gap-3 p-2 rounded-md hover:bg-accent group">
      <span className="w-8 text-center text-sm text-muted-foreground group-hover:hidden">
        {index}
      </span>
      <Button
        variant="ghost"
        size="icon-sm"
        className="hidden group-hover:flex size-8"
        onClick={onPlay}
      >
        {isPlaying ? <Pause className="size-4" /> : <Play className="size-4" />}
      </Button>

      <div className="flex-1 min-w-0">
        <p className="font-medium truncate">{title}</p>
        <p className="text-sm text-muted-foreground truncate">{artist}</p>
      </div>

      <Button variant="ghost" size="icon-sm" className="opacity-0 group-hover:opacity-100">
        <Heart className="size-4" />
      </Button>

      <span className="text-sm text-muted-foreground w-12 text-right">{duration}</span>

      <Button variant="ghost" size="icon-sm" className="opacity-0 group-hover:opacity-100">
        <MoreHorizontal className="size-4" />
      </Button>
    </div>
  );
}
