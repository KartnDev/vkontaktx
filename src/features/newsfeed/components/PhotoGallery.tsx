/**
 * PhotoGallery Component
 * ======================
 * Photo grid for posts (1-10 photos)
 */

import { useMemo, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { VKPhoto } from "@/shared/types";
import { getBestPhotoSize } from "../types";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PhotoGalleryProps {
  photos: VKPhoto[];
}

export function PhotoGallery({ photos }: PhotoGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  // Get optimized URLs for photos
  const photoUrls = useMemo(() => {
    return photos.map((photo) => {
      const size = getBestPhotoSize(photo.sizes, 600);
      const fullSize = getBestPhotoSize(photo.sizes, 1200);
      return {
        thumb: size?.url || "",
        full: fullSize?.url || size?.url || "",
        width: size?.width || 0,
        height: size?.height || 0,
      };
    });
  }, [photos]);

  const count = photos.length;

  // Grid layout based on photo count
  const gridClass = useMemo(() => {
    switch (count) {
      case 1:
        return "grid-cols-1";
      case 2:
        return "grid-cols-2";
      case 3:
        return "grid-cols-2 grid-rows-2";
      case 4:
        return "grid-cols-2 grid-rows-2";
      case 5:
        return "grid-cols-3 grid-rows-2";
      default:
        return "grid-cols-3 grid-rows-2";
    }
  }, [count]);

  // Navigate in lightbox
  const handlePrev = () => {
    if (selectedIndex !== null) {
      setSelectedIndex(selectedIndex === 0 ? count - 1 : selectedIndex - 1);
    }
  };

  const handleNext = () => {
    if (selectedIndex !== null) {
      setSelectedIndex(selectedIndex === count - 1 ? 0 : selectedIndex + 1);
    }
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") handlePrev();
    if (e.key === "ArrowRight") handleNext();
    if (e.key === "Escape") setSelectedIndex(null);
  };

  if (count === 0) return null;

  return (
    <>
      <div className={cn("grid gap-0.5 overflow-hidden", gridClass)}>
        {photoUrls.slice(0, 6).map((photo, index) => {
          // Special layout for 3 photos: first takes full height on left
          const isFirstOfThree = count === 3 && index === 0;
          // Special layout for 5+ photos: first two are larger
          const isLargeInFive = count >= 5 && index < 2;
          // Show "+X more" on last visible photo if more than 6
          const showMore = count > 6 && index === 5;

          return (
            <button
              key={index}
              onClick={() => setSelectedIndex(index)}
              className={cn(
                "relative overflow-hidden bg-muted cursor-pointer focus:outline-none",
                "hover:opacity-95 transition-opacity",
                count === 1 && "aspect-video max-h-[500px]",
                count === 2 && "aspect-square",
                isFirstOfThree && "row-span-2 aspect-auto",
                count === 4 && "aspect-square",
                isLargeInFive && "row-span-1",
                count >= 5 && index >= 2 && "aspect-square"
              )}
            >
              <img
                src={photo.thumb}
                alt=""
                className="w-full h-full object-cover"
                loading="lazy"
              />
              {showMore && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <span className="text-white text-2xl font-semibold">
                    +{count - 6}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Lightbox */}
      <Dialog
        open={selectedIndex !== null}
        onOpenChange={() => setSelectedIndex(null)}
      >
        <DialogContent
          className="max-w-[95vw] max-h-[95vh] p-0 border-0 bg-transparent shadow-none"
          onKeyDown={handleKeyDown}
        >
          <div className="relative flex items-center justify-center">
            {/* Close button */}
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 z-10 text-white bg-black/50 hover:bg-black/70"
              onClick={() => setSelectedIndex(null)}
            >
              <X className="size-5" />
            </Button>

            {/* Navigation */}
            {count > 1 && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute left-2 text-white bg-black/50 hover:bg-black/70"
                  onClick={handlePrev}
                >
                  <ChevronLeft className="size-6" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 text-white bg-black/50 hover:bg-black/70"
                  onClick={handleNext}
                >
                  <ChevronRight className="size-6" />
                </Button>
              </>
            )}

            {/* Image */}
            {selectedIndex !== null && (
              <img
                src={photoUrls[selectedIndex].full}
                alt=""
                className="max-w-full max-h-[90vh] object-contain rounded-lg"
              />
            )}

            {/* Counter */}
            {count > 1 && selectedIndex !== null && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white bg-black/50 px-3 py-1 rounded-full text-sm">
                {selectedIndex + 1} / {count}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
