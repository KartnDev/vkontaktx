/**
 * TrackList - List of tracks with playback controls
 */

import { ScrollArea } from "@/components/ui/scroll-area";
import { TrackItem } from "./TrackItem";
import type { Track } from "../types";

interface TrackListProps {
  tracks: Track[];
  currentTrackId?: string;
  isPlaying: boolean;
  onPlayTrack: (track: Track, index: number) => void;
  onAddToQueue?: (track: Track) => void;
  onAddToQueueNext?: (track: Track) => void;
  onRemoveTrack?: (index: number) => void;
  showIndex?: boolean;
  showCover?: boolean;
  maxHeight?: string;
}

export function TrackList({
  tracks,
  currentTrackId,
  isPlaying,
  onPlayTrack,
  onAddToQueue,
  onAddToQueueNext,
  onRemoveTrack,
  showIndex = true,
  showCover = true,
  maxHeight = "400px",
}: TrackListProps) {
  if (tracks.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
        Нет треков
      </div>
    );
  }

  return (
    <ScrollArea className="w-full" style={{ maxHeight }}>
      <div className="space-y-0.5 p-1">
        {tracks.map((track, index) => (
          <TrackItem
            key={track.id}
            track={track}
            index={index}
            isActive={track.id === currentTrackId}
            isPlaying={track.id === currentTrackId && isPlaying}
            onPlay={() => onPlayTrack(track, index)}
            onAddToQueue={onAddToQueue ? () => onAddToQueue(track) : undefined}
            onAddToQueueNext={
              onAddToQueueNext ? () => onAddToQueueNext(track) : undefined
            }
            onRemove={onRemoveTrack ? () => onRemoveTrack(index) : undefined}
            showIndex={showIndex}
            showCover={showCover}
          />
        ))}
      </div>
    </ScrollArea>
  );
}
