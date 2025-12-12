/**
 * MessageInput
 * =============
 * Component for composing and sending messages.
 */

import { useCallback, useRef, KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Send, Smile } from "lucide-react";
import { cn } from "@/lib/utils";
import { AttachmentPicker } from "./AttachmentPicker";
import type { PendingAttachment } from "../types";

interface MessageInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onAttach?: (file: File) => void;
  onRemoveAttachment?: (id: string) => void;
  attachments?: PendingAttachment[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function MessageInput({
  value,
  onChange,
  onSend,
  onAttach,
  onRemoveAttachment,
  attachments = [],
  placeholder = "Напишите сообщение...",
  disabled,
  className,
}: MessageInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChange(e.target.value);

      // Auto-resize
      const textarea = e.target;
      textarea.style.height = "auto";
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + "px";
    },
    [onChange]
  );

  // Handle keyboard shortcuts
  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      // Send on Enter (without Shift)
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        if (value.trim() || attachments.length > 0) {
          onSend();
          // Reset textarea height
          if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
          }
        }
      }
    },
    [value, attachments.length, onSend]
  );

  const canSend = value.trim().length > 0 || attachments.length > 0;

  return (
    <div className={cn("border-t border-border bg-card", className)}>
      {/* Attachment previews */}
      {attachments.length > 0 && (
        <div className="px-4 pt-3">
          <div className="flex flex-wrap gap-2 p-2 bg-muted/50 rounded-md">
            {attachments.map((attachment) => (
              <div key={attachment.id} className="relative group">
                {attachment.type === "photo" && attachment.preview ? (
                  <div className="relative w-16 h-16 rounded overflow-hidden">
                    <img
                      src={attachment.preview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-16 h-16 rounded bg-muted flex items-center justify-center text-xs text-muted-foreground">
                    {attachment.file?.name?.slice(0, 8)}...
                  </div>
                )}
                {onRemoveAttachment && (
                  <button
                    onClick={() => onRemoveAttachment(attachment.id)}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Input row */}
      <div className="flex items-end gap-2 p-3">
        {/* Attachment button */}
        {onAttach && (
          <AttachmentPicker
            onAttach={onAttach}
            disabled={disabled}
          />
        )}

        {/* Emoji button (placeholder for future) */}
        <Button
          variant="ghost"
          size="icon"
          disabled={disabled}
          className="shrink-0"
        >
          <Smile className="w-5 h-5" />
        </Button>

        {/* Text input */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            rows={1}
            className={cn(
              "w-full resize-none bg-muted/50 rounded-lg px-4 py-2.5",
              "border border-input focus:border-ring focus:ring-1 focus:ring-ring",
              "outline-none transition-all",
              "placeholder:text-muted-foreground",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              "text-sm leading-relaxed"
            )}
            style={{ maxHeight: "120px" }}
          />
        </div>

        {/* Send button */}
        <Button
          onClick={onSend}
          disabled={disabled || !canSend}
          size="icon"
          className="shrink-0"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
