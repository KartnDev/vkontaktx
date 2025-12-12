/**
 * PostMedia Component
 * ===================
 * Renders all media attachments (photos, videos, links)
 */

import { useMemo } from "react";
import type { VKAttachment, VKPhoto, VKVideo, VKLink } from "@/shared/types";
import { PhotoGallery } from "./PhotoGallery";
import { VideoPreview } from "./VideoPreview";
import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

interface PostMediaProps {
  attachments?: VKAttachment[];
  className?: string;
}

// Link preview card component
function LinkPreview({ link }: { link: VKLink }) {
  const handleClick = () => {
    window.open(link.url, "_blank");
  };

  // Extract domain from URL
  const domain = useMemo(() => {
    try {
      return new URL(link.url).hostname.replace("www.", "");
    } catch {
      return link.url;
    }
  }, [link.url]);

  return (
    <button
      onClick={handleClick}
      className="w-full text-left border border-border rounded-lg overflow-hidden bg-card hover:bg-accent/50 transition-colors"
    >
      <div className="p-3 flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <div className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
            <ExternalLink className="size-3" />
            {domain}
          </div>
          {link.title && (
            <div className="font-medium text-foreground line-clamp-2">
              {link.title}
            </div>
          )}
          {link.description && (
            <div className="text-sm text-muted-foreground line-clamp-2 mt-1">
              {link.description}
            </div>
          )}
        </div>
      </div>
    </button>
  );
}

export function PostMedia({ attachments, className }: PostMediaProps) {
  if (!attachments || attachments.length === 0) return null;

  // Group attachments by type
  const photos: VKPhoto[] = [];
  const videos: VKVideo[] = [];
  const links: VKLink[] = [];

  attachments.forEach((att) => {
    if (att.type === "photo" && att.photo) {
      photos.push(att.photo);
    } else if (att.type === "video" && att.video) {
      videos.push(att.video);
    } else if (att.type === "link" && att.link) {
      links.push(att.link);
    }
  });

  return (
    <div className={cn("space-y-2", className)}>
      {/* Photo gallery */}
      {photos.length > 0 && <PhotoGallery photos={photos} />}

      {/* Videos */}
      {videos.length > 0 && (
        <div className="space-y-2 px-0">
          {videos.map((video, index) => (
            <VideoPreview key={`${video.owner_id}_${video.id}_${index}`} video={video} />
          ))}
        </div>
      )}

      {/* Links */}
      {links.length > 0 && (
        <div className="space-y-2 px-4">
          {links.map((link, index) => (
            <LinkPreview key={`${link.url}_${index}`} link={link} />
          ))}
        </div>
      )}
    </div>
  );
}
