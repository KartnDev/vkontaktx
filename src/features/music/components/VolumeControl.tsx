/**
 * VolumeControl - Volume slider with mute toggle
 */

import { Volume, Volume1, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface VolumeControlProps {
  volume: number;
  isMuted: boolean;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
}

export function VolumeControl({
  volume,
  isMuted,
  onVolumeChange,
  onToggleMute,
}: VolumeControlProps) {
  const getVolumeIcon = () => {
    if (isMuted || volume === 0) {
      return <VolumeX className="w-4 h-4" />;
    }
    if (volume < 0.33) {
      return <Volume className="w-4 h-4" />;
    }
    if (volume < 0.66) {
      return <Volume1 className="w-4 h-4" />;
    }
    return <Volume2 className="w-4 h-4" />;
  };

  const handleValueChange = (value: number[]) => {
    onVolumeChange(value[0] / 100);
  };

  const displayVolume = isMuted ? 0 : volume * 100;

  return (
    <div className="flex items-center gap-2">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onToggleMute}
            className="text-muted-foreground hover:text-foreground"
          >
            {getVolumeIcon()}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">
          {isMuted ? "Включить звук (M)" : "Выключить звук (M)"}
        </TooltipContent>
      </Tooltip>
      <Slider
        value={[displayVolume]}
        onValueChange={handleValueChange}
        max={100}
        step={1}
        className="w-24 cursor-pointer"
      />
    </div>
  );
}
