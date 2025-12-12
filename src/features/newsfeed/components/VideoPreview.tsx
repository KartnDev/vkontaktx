/**
 * VideoPreview Component
 * ======================
 * Video thumbnail with play button
 */

import { useMemo } from "react";
import type { VKVideo } from "@/shared/types";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";

interface VideoPreviewProps {
  video: VKVideo;
  className?: string;
}

// Format video duration (seconds to mm:ss or hh:mm:ss)
function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  if (h > 0) {
    return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  }
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function VideoPreview({ video, className }: VideoPreviewProps) {
  // Get best thumbnail
  const thumbnail = useMemo(() => {
    if (!video.image || video.image.length === 0) return "";
    // Get largest available
    const sorted = [...video.image].sort((a, b) => b.width - a.width);
    return sorted[0].url;
  }, [video.image]);

  const duration = useMemo(() => formatDuration(video.duration), [video.duration]);

  const handleClick = () => {
    // Open video in VK player or external browser
    const videoUrl = `https://vk.com/video${video.owner_id}_${video.id}`;
    window.open(videoUrl, "_blank");
  };

  return (
    <button
      onClick={handleClick}
      className={cn(
        "relative w-full aspect-video bg-muted overflow-hidden group cursor-pointer",
        className
      )}
    >
      {/* Thumbnail */}
      {thumbnail && (
        <img
          src={thumbnail}
          alt={video.title}
          className="w-full h-full object-cover transition-transform group-hover:scale-105"
          loading="lazy"
        />
      )}

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors" />

      {/* Play button */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="size-16 rounded-full bg-white/90 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
          <Play className="size-8 text-primary fill-primary ml-1" />
        </div>
      </div>

      {/* Duration */}
      <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-1.5 py-0.5 rounded">
        {duration}
      </div>

      {/* Title */}
      {video.title && (
        <div className="absolute bottom-2 left-2 right-16 text-white text-sm truncate drop-shadow-lg">
          {video.title}
        </div>
      )}
    </button>
  );
}
