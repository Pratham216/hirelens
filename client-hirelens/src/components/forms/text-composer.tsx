import { Loader2, Paperclip, SendHorizontal } from "lucide-react";
import type { ChangeEvent, FormEvent } from "react";
import { IconButton } from "@/components/primitives/icon-button";
import { TextareaField } from "@/components/primitives/textarea-field";
import { FilePicker } from "@/components/primitives/ui-kit";

export function TextComposer({
  content,
  isUploading,
  canSend,
  disabled,
  onFileSelect,
  onChange,
  onSubmit,
}: TextComposerProps) {
  return (
    <form
      className="mx-4 my-3 flex items-end gap-1.5 rounded-2xl border border-border bg-white p-1.5 shadow-2xs transition-shadow focus-within:border-border-strong focus-within:shadow-sm"
      onSubmit={onSubmit}
    >
      <FilePicker
        accept=".pdf,.docx,.doc,.txt,.xlsx,.xls,.pptx,.ppt,.csv,.zip,.rar,.7z,.png,.jpg,.jpeg,.gif,.mp4,.webm,.mp3,.wav"
        onChange={onFileSelect}
      >
        {({ openPicker }) => (
          <IconButton
            disabled={disabled || isUploading}
            label="Attach file"
            onClick={openPicker}
            type="button"
          >
            <Paperclip className="h-4 w-4" />
          </IconButton>
        )}
      </FilePicker>

      <TextareaField
        disabled={disabled || isUploading}
        onChange={onChange}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (canSend && !(disabled || isUploading)) {
              e.currentTarget.form?.requestSubmit();
            }
          }
        }}
        placeholder="Write a message…"
        resize="none"
        variant="bare"
        rows={Math.min(4, Math.max(1, Math.ceil(content.length / 50)))}
        value={content}
      />

      <IconButton
        disabled={!canSend || disabled || isUploading}
        label="Send message"
        className="rounded-xl"
        tone="brand-solid"
        type="submit"
      >
        {isUploading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <SendHorizontal className="h-4 w-4 text-white" />
        )}
      </IconButton>
    </form>
  );
}

export interface TextComposerProps {
  content: string;
  isUploading: boolean;
  canSend: boolean;
  disabled?: boolean;
  onFileSelect: (e: ChangeEvent<HTMLInputElement>) => void;
  onChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  onSubmit: (e: FormEvent) => void;
}
