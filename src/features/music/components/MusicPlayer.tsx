/**
 * MusicPlayer - Bottom music player bar
 *
 * Features:
 * - Play/Pause/Next/Previous
 * - Progress bar with seek
 * - Volume control with mute
 * - Shuffle and Repeat modes
 * - Queue management panel
 * - Album art display
 * - Keyboard shortcuts (Space = play/pause, etc.)
 */

import { useEffect } from "react";
import { ListMusic } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { usePlayer } from "../hooks/usePlayer";
import { TrackInfo } from "./TrackInfo";
import { PlayerControls } from "./PlayerControls";
import { ProgressBar } from "./ProgressBar";
import { VolumeControl } from "./VolumeControl";
import { QueuePanel } from "./QueuePanel";
import { MOCK_TRACKS } from "../api/audioApi";

export function MusicPlayer() {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    repeatMode,
    shuffleMode,
    queue,
    queueIndex,
    isQueueOpen,
    toggle,
    next,
    previous,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    toggleRepeat,
    setQueue,
    playFromQueue,
    removeFromQueue,
    clearQueue,
    toggleQueue,
  } = usePlayer();

  // Load mock tracks on mount for demo (without autoplay)
  useEffect(() => {
    if (queue.length === 0) {
      setQueue(MOCK_TRACKS, 0, false);
    }
  }, []);

  return (
    <>
      {/* Queue Panel */}
      <QueuePanel
        isOpen={isQueueOpen}
        queue={queue}
        currentIndex={queueIndex}
        isPlaying={isPlaying}
        onClose={toggleQueue}
        onPlayFromQueue={playFromQueue}
        onRemoveFromQueue={removeFromQueue}
        onClearQueue={clearQueue}
      />

      {/* Player Bar */}
      <div
        className={cn(
          "h-20 bg-card border-t border-border",
          "flex items-center px-4 gap-4",
          "fixed bottom-0 left-0 right-0 z-50"
        )}
      >
        {/* Left: Track info */}
        <TrackInfo track={currentTrack} />

        {/* Center: Controls + Progress */}
        <div className="flex-1 flex flex-col items-center gap-1 max-w-2xl mx-auto">
          <PlayerControls
            isPlaying={isPlaying}
            shuffleMode={shuffleMode}
            repeatMode={repeatMode}
            hasTrack={!!currentTrack}
            onToggle={toggle}
            onNext={next}
            onPrevious={previous}
            onToggleShuffle={toggleShuffle}
            onToggleRepeat={toggleRepeat}
          />
          <ProgressBar
            currentTime={currentTime}
            duration={duration || currentTrack?.duration || 0}
            onSeek={seek}
          />
        </div>

        {/* Right: Volume + Queue button */}
        <div className="flex items-center gap-3 w-64 justify-end">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={toggleQueue}
                className={cn(
                  "text-muted-foreground hover:text-foreground",
                  isQueueOpen && "text-primary"
                )}
              >
                <ListMusic className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">
              Очередь (Q)
            </TooltipContent>
          </Tooltip>

          <VolumeControl
            volume={volume}
            isMuted={isMuted}
            onVolumeChange={setVolume}
            onToggleMute={toggleMute}
          />
        </div>
      </div>
    </>
  );
}
