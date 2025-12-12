/**
 * TrackInfo - Displays current track info with album art
 */

import { Music } from "lucide-react";
import type { Track } from "../types";

interface TrackInfoProps {
  track: Track | null;
}

export function TrackInfo({ track }: TrackInfoProps) {
  if (!track) {
    return (
      <div className="flex items-center gap-3 w-64 min-w-0">
        <div className="w-14 h-14 rounded-md bg-muted flex items-center justify-center shrink-0">
          <Music className="w-6 h-6 text-muted-foreground" />
        </div>
        <div className="min-w-0">
          <div className="text-sm text-muted-foreground">
            Ничего не играет
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 w-64 min-w-0">
      {/* Album art */}
      <div className="w-14 h-14 rounded-md bg-muted overflow-hidden shrink-0">
        {track.coverUrl ? (
          <img
            src={track.coverUrl}
            alt={track.album || track.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Music className="w-6 h-6 text-muted-foreground" />
          </div>
        )}
      </div>

      {/* Track info */}
      <div className="min-w-0 flex flex-col justify-center">
        <div className="font-medium text-sm truncate" title={track.title}>
          {track.title}
        </div>
        <div
          className="text-xs text-muted-foreground truncate"
          title={track.artist}
        >
          {track.artist}
        </div>
      </div>
    </div>
  );
}
