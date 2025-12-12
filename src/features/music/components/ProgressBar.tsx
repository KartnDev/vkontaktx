/**
 * ProgressBar - Track progress with seek functionality
 */

import { Slider } from "@/components/ui/slider";
import { formatTime } from "../utils/formatTime";

interface ProgressBarProps {
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
}

export function ProgressBar({ currentTime, duration, onSeek }: ProgressBarProps) {
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleValueChange = (value: number[]) => {
    const newTime = (value[0] / 100) * duration;
    onSeek(newTime);
  };

  return (
    <div className="flex items-center gap-2 w-full max-w-lg">
      <span className="text-xs text-muted-foreground w-10 text-right tabular-nums">
        {formatTime(currentTime)}
      </span>
      <Slider
        value={[progress]}
        onValueChange={handleValueChange}
        max={100}
        step={0.1}
        className="flex-1 cursor-pointer"
      />
      <span className="text-xs text-muted-foreground w-10 tabular-nums">
        {formatTime(duration)}
      </span>
    </div>
  );
}
