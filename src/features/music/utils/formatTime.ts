/**
 * Format time utilities for music player
 */

/**
 * Format seconds to mm:ss format
 * @param seconds - Time in seconds
 * @returns Formatted time string (e.g., "3:45")
 */
export function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) {
    return "0:00";
  }

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Format seconds to hh:mm:ss format for longer durations
 * @param seconds - Time in seconds
 * @returns Formatted time string (e.g., "1:03:45" or "3:45")
 */
export function formatTimeLong(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) {
    return "0:00";
  }

  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hours > 0) {
    return `${hours}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }

  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Parse mm:ss or hh:mm:ss format to seconds
 * @param timeString - Time string (e.g., "3:45" or "1:03:45")
 * @returns Time in seconds
 */
export function parseTime(timeString: string): number {
  const parts = timeString.split(":").map(Number);

  if (parts.length === 3) {
    const [hours, mins, secs] = parts;
    return hours * 3600 + mins * 60 + secs;
  }

  if (parts.length === 2) {
    const [mins, secs] = parts;
    return mins * 60 + secs;
  }

  return 0;
}
