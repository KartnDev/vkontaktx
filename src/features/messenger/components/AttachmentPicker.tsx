/**
 * AttachmentPicker
 * =================
 * Component for selecting and previewing attachments.
 */

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Paperclip, Image, FileText, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PendingAttachment } from "../types";

interface AttachmentPickerProps {
  onAttach: (file: File) => void;
  attachments?: PendingAttachment[];
  onRemove?: (id: string) => void;
  disabled?: boolean;
  className?: string;
}

export function AttachmentPicker({
  onAttach,
  attachments = [],
  onRemove,
  disabled,
  className,
}: AttachmentPickerProps) {
  const photoInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file) => {
        onAttach(file);
      });
    }
    // Reset input
    e.target.value = "";
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {/* Attachment previews */}
      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 p-2 bg-muted/50 rounded-md">
          {attachments.map((attachment) => (
            <div
              key={attachment.id}
              className="relative group"
            >
              {attachment.type === "photo" && attachment.preview ? (
                <div className="relative w-16 h-16 rounded overflow-hidden">
                  <img
                    src={attachment.preview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  {attachment.uploadProgress !== undefined && attachment.uploadProgress < 100 && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <span className="text-white text-xs">{attachment.uploadProgress}%</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-16 h-16 rounded bg-muted flex items-center justify-center">
                  <FileText className="w-6 h-6 text-muted-foreground" />
                </div>
              )}
              {onRemove && (
                <button
                  onClick={() => onRemove(attachment.id)}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Hidden file inputs */}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileSelect}
        className="hidden"
      />
      <input
        ref={docInputRef}
        type="file"
        multiple
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Attachment button with dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            disabled={disabled}
            className="shrink-0"
          >
            <Paperclip className="w-5 h-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onClick={() => photoInputRef.current?.click()}>
            <Image className="w-4 h-4 mr-2" />
            Фото
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => docInputRef.current?.click()}>
            <FileText className="w-4 h-4 mr-2" />
            Документ
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
