/**
 * PostContent Component
 * =====================
 * Post text with "show more" functionality
 */

import { Button } from "@/components/ui/button";

interface PostContentProps {
  text: string;
  truncated: boolean;
  isExpanded: boolean;
  onToggleExpand: () => void;
}

export function PostContent({
  text,
  truncated,
  isExpanded,
  onToggleExpand,
}: PostContentProps) {
  if (!text) return null;

  return (
    <div className="px-4 pb-3">
      <p className="text-foreground whitespace-pre-wrap break-words">{text}</p>
      {truncated && !isExpanded && (
        <Button
          variant="link"
          className="p-0 h-auto text-primary font-normal"
          onClick={onToggleExpand}
        >
          Show more
        </Button>
      )}
      {isExpanded && (
        <Button
          variant="link"
          className="p-0 h-auto text-primary font-normal"
          onClick={onToggleExpand}
        >
          Show less
        </Button>
      )}
    </div>
  );
}
