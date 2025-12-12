/**
 * PlayerControls - Play/Pause/Next/Previous buttons with shuffle and repeat
 */

import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { RepeatMode, ShuffleMode } from "../types";

interface PlayerControlsProps {
  isPlaying: boolean;
  shuffleMode: ShuffleMode;
  repeatMode: RepeatMode;
  hasTrack: boolean;
  onToggle: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
}

export function PlayerControls({
  isPlaying,
  shuffleMode,
  repeatMode,
  hasTrack,
  onToggle,
  onNext,
  onPrevious,
  onToggleShuffle,
  onToggleRepeat,
}: PlayerControlsProps) {
  const getRepeatIcon = () => {
    if (repeatMode === "one") {
      return <Repeat1 className="w-4 h-4" />;
    }
    return <Repeat className="w-4 h-4" />;
  };

  const getRepeatTooltip = () => {
    switch (repeatMode) {
      case "off":
        return "Повтор: выключен";
      case "all":
        return "Повтор: все треки";
      case "one":
        return "Повтор: один трек";
    }
  };

  return (
    <div className="flex items-center gap-2">
      {/* Shuffle */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onToggleShuffle}
            className={shuffleMode === "on" ? "text-primary" : "text-muted-foreground"}
          >
            <Shuffle className="w-4 h-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">
          {shuffleMode === "on" ? "Перемешивание: включено" : "Перемешивание: выключено"}
        </TooltipContent>
      </Tooltip>

      {/* Previous */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onPrevious}
            disabled={!hasTrack}
          >
            <SkipBack className="w-4 h-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">
          Предыдущий (Shift+←)
        </TooltipContent>
      </Tooltip>

      {/* Play/Pause */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="default"
            size="icon"
            onClick={onToggle}
            disabled={!hasTrack}
            className="rounded-full"
          >
            {isPlaying ? (
              <Pause className="w-5 h-5" />
            ) : (
              <Play className="w-5 h-5 ml-0.5" />
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">
          {isPlaying ? "Пауза (Space)" : "Играть (Space)"}
        </TooltipContent>
      </Tooltip>

      {/* Next */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onNext}
            disabled={!hasTrack}
          >
            <SkipForward className="w-4 h-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">
          Следующий (Shift+→)
        </TooltipContent>
      </Tooltip>

      {/* Repeat */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onToggleRepeat}
            className={repeatMode !== "off" ? "text-primary" : "text-muted-foreground"}
          >
            {getRepeatIcon()}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">
          {getRepeatTooltip()}
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
