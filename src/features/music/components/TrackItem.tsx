/**
 * TrackItem - Single track in a list
 */

import { Play, Pause, MoreHorizontal, Music } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { formatTime } from "../utils/formatTime";
import type { Track } from "../types";

interface TrackItemProps {
  track: Track;
  index: number;
  isActive: boolean;
  isPlaying: boolean;
  onPlay: () => void;
  onAddToQueue?: () => void;
  onAddToQueueNext?: () => void;
  onRemove?: () => void;
  showIndex?: boolean;
  showCover?: boolean;
}

export function TrackItem({
  track,
  index,
  isActive,
  isPlaying,
  onPlay,
  onAddToQueue,
  onAddToQueueNext,
  onRemove,
  showIndex = true,
  showCover = true,
}: TrackItemProps) {
  return (
    <div
      className={cn(
        "group flex items-center gap-3 px-3 py-2 rounded-md transition-colors",
        "hover:bg-accent cursor-pointer",
        isActive && "bg-accent"
      )}
      onClick={onPlay}
    >
      {/* Index / Play button */}
      <div className="w-8 flex items-center justify-center shrink-0">
        {isActive && isPlaying ? (
          <div className="flex items-center gap-0.5">
            <span className="w-1 h-3 bg-primary rounded-full animate-pulse" />
            <span className="w-1 h-4 bg-primary rounded-full animate-pulse delay-75" />
            <span className="w-1 h-2 bg-primary rounded-full animate-pulse delay-150" />
          </div>
        ) : (
          <>
            <span className="text-sm text-muted-foreground group-hover:hidden">
              {showIndex ? index + 1 : null}
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              className="hidden group-hover:flex h-8 w-8"
              onClick={(e) => {
                e.stopPropagation();
                onPlay();
              }}
            >
              {isActive && isPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 ml-0.5" />
              )}
            </Button>
          </>
        )}
      </div>

      {/* Cover */}
      {showCover && (
        <div className="w-10 h-10 rounded bg-muted overflow-hidden shrink-0">
          {track.coverUrl ? (
            <img
              src={track.coverUrl}
              alt={track.album || track.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Music className="w-4 h-4 text-muted-foreground" />
            </div>
          )}
        </div>
      )}

      {/* Track info */}
      <div className="flex-1 min-w-0">
        <div
          className={cn(
            "text-sm font-medium truncate",
            isActive && "text-primary"
          )}
        >
          {track.title}
        </div>
        <div className="text-xs text-muted-foreground truncate">
          {track.artist}
        </div>
      </div>

      {/* Duration */}
      <div className="text-sm text-muted-foreground tabular-nums shrink-0">
        {formatTime(track.duration)}
      </div>

      {/* Actions menu */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            className="opacity-0 group-hover:opacity-100 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <MoreHorizontal className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={onPlay}>
            Играть
          </DropdownMenuItem>
          {onAddToQueueNext && (
            <DropdownMenuItem onClick={onAddToQueueNext}>
              Добавить следующим
            </DropdownMenuItem>
          )}
          {onAddToQueue && (
            <DropdownMenuItem onClick={onAddToQueue}>
              Добавить в очередь
            </DropdownMenuItem>
          )}
          {onRemove && (
            <DropdownMenuItem
              onClick={onRemove}
              className="text-destructive focus:text-destructive"
            >
              Удалить из очереди
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
