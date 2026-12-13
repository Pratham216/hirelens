import type { ChangeEvent, FormEvent } from "react";
import { useState } from "react";
import {
  useFileAttachment,
  useTypingHeartbeat,
} from "@/hooks/session/chat-attachments";
import type { ChatAttachment } from "@/types/chat";
import { FilePreviewPanel } from "./file-preview-panel";
import { TextComposer } from "./text-composer";

export function MessageInput({
  onSend,
  onStartTyping,
  onStopTyping,
  disabled,
}: MessageInputProps) {
  const [content, setContent] = useState("");

  useTypingHeartbeat(content, onStartTyping, onStopTyping);

  const {
    selectedFile,
    previewUrl,
    uploadProgress,
    uploadError,
    isUploading,
    resetFileState,
    handleFileSelect,
    handleSendFile,
  } = useFileAttachment(onSend, disabled);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (disabled || isUploading) {
      return;
    }

    const trimmed = content.trim();
    if (!trimmed) {
      return;
    }
    onSend(trimmed);
    setContent("");
    onStopTyping();
  };

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const nextValue = e.target.value;
    setContent(nextValue);
    if (nextValue.trim().length > 0) {
      onStartTyping();
    } else {
      onStopTyping();
    }
  };

  const canSend = Boolean(content.trim());

  return (
    <div className="border-border border-t bg-white">
      {uploadError && (
        <div className="px-3 pt-2 font-medium text-danger-600 text-xs">
          {uploadError}
        </div>
      )}

      {selectedFile ? (
        <FilePreviewPanel
          disabled={disabled}
          file={selectedFile}
          isUploading={isUploading}
          onCancel={resetFileState}
          onSendFile={() => {
            handleSendFile();
            setContent("");
            onStopTyping();
          }}
          previewUrl={previewUrl}
          uploadProgress={uploadProgress}
        />
      ) : (
        <TextComposer
          canSend={canSend}
          content={content}
          disabled={disabled}
          isUploading={isUploading}
          onChange={handleChange}
          onFileSelect={handleFileSelect}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}

export interface MessageInputProps {
  onSend: (content: string, attachment?: ChatAttachment | null) => void;
  onStartTyping: () => void;
  onStopTyping: () => void;
  disabled?: boolean;
}
