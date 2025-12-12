/**
 * QueuePanel - Slide-out panel showing playback queue
 */

import { X, ListMusic, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { TrackItem } from "./TrackItem";
import type { Track } from "../types";

interface QueuePanelProps {
  isOpen: boolean;
  queue: Track[];
  currentIndex: number;
  isPlaying: boolean;
  onClose: () => void;
  onPlayFromQueue: (index: number) => void;
  onRemoveFromQueue: (index: number) => void;
  onClearQueue: () => void;
}

export function QueuePanel({
  isOpen,
  queue,
  currentIndex,
  isPlaying,
  onClose,
  onPlayFromQueue,
  onRemoveFromQueue,
  onClearQueue,
}: QueuePanelProps) {
  const currentTrack = queue[currentIndex];
  const upcomingTracks = queue.slice(currentIndex + 1);
  const upcomingStartIndex = currentIndex + 1;

  return (
    <div
      className={cn(
        "fixed right-0 top-0 bottom-20 w-80 bg-card border-l border-border shadow-lg z-40",
        "transform transition-transform duration-300 ease-in-out",
        isOpen ? "translate-x-0" : "translate-x-full"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <ListMusic className="w-5 h-5" />
          <h2 className="font-semibold">Очередь</h2>
          <span className="text-sm text-muted-foreground">
            ({queue.length})
          </span>
        </div>
        <div className="flex items-center gap-1">
          {queue.length > 0 && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onClearQueue}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Content */}
      <ScrollArea className="h-[calc(100%-64px)]">
        {queue.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
            <ListMusic className="w-12 h-12 mb-3 opacity-50" />
            <p className="text-sm">Очередь пуста</p>
            <p className="text-xs mt-1">Добавьте треки для воспроизведения</p>
          </div>
        ) : (
          <div className="p-2">
            {/* Now playing */}
            {currentTrack && (
              <>
                <div className="px-2 py-1.5">
                  <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Сейчас играет
                  </h3>
                </div>
                <TrackItem
                  track={currentTrack}
                  index={currentIndex}
                  isActive={true}
                  isPlaying={isPlaying}
                  onPlay={() => onPlayFromQueue(currentIndex)}
                  showIndex={false}
                  showCover={true}
                />
              </>
            )}

            {/* Upcoming */}
            {upcomingTracks.length > 0 && (
              <>
                <Separator className="my-2" />
                <div className="px-2 py-1.5">
                  <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Далее ({upcomingTracks.length})
                  </h3>
                </div>
                <div className="space-y-0.5">
                  {upcomingTracks.map((track, index) => {
                    const queueIndex = upcomingStartIndex + index;
                    return (
                      <TrackItem
                        key={`${track.id}-${queueIndex}`}
                        track={track}
                        index={index}
                        isActive={false}
                        isPlaying={false}
                        onPlay={() => onPlayFromQueue(queueIndex)}
                        onRemove={() => onRemoveFromQueue(queueIndex)}
                        showIndex={true}
                        showCover={true}
                      />
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
