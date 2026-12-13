import { cn } from "@hirelens/client-utils/cn";
import { EditorContent } from "@tiptap/react";
import type React from "react";
import { useState } from "react";
import { TiptapEditorToolbar } from "@/components/actions/tiptap-editor-toolbar";

import { useTiptapEditor } from "../../hooks/flow/jd-lifecycle-helpers";
import { UrlInputDialog } from "./url-input-dialog";
import "./tiptap-document.css";

export type TiptapEditorHeight = "200px" | "400px" | "500px";

const TIPTAP_EDITOR_HEIGHT_CLASS: Record<TiptapEditorHeight, string> = {
  "200px": "h-50",
  "400px": "h-100",
  "500px": "h-125",
};

const TIPTAP_EDITOR_MIN_HEIGHT_CLASS: Record<TiptapEditorHeight, string> = {
  "200px": "min-h-50",
  "400px": "min-h-100",
  "500px": "min-h-125",
};

const TiptapEditor: React.FC<TiptapEditorProps> = ({
  content,
  onChange,
  placeholder = "Start writing...",
  height = "400px",
  className = "",
  readOnly = false,
  compactSpacing = false,
  compactJDPreview = false,
}) => {
  const { editor, isEditorEmpty } = useTiptapEditor({
    content,
    onChange,
    placeholder,
    readOnly,
    compactSpacing,
    compactJDPreview,
  });

  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  if (!editor) {
    return null;
  }

  const handleLinkSubmit = () => {
    if (linkUrl.trim()) {
      editor.chain().focus().setLink({ href: linkUrl.trim() }).run();
      setLinkUrl("");
      setLinkDialogOpen(false);
    }
  };

  const handleImageSubmit = () => {
    if (imageUrl.trim()) {
      editor.chain().focus().setImage({ src: imageUrl.trim() }).run();
      setImageUrl("");
      setImageDialogOpen(false);
    }
  };

  const variantClass =
    (compactJDPreview && "tiptap-compact-jd") ||
    (compactSpacing && "tiptap-compact-spacing") ||
    "";

  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-white shadow-sm",
        variantClass,
        className
      )}
    >
      {!readOnly && (
        <TiptapEditorToolbar
          editor={editor}
          onAddImage={() => setImageDialogOpen(true)}
          onAddLink={() => setLinkDialogOpen(true)}
        />
      )}

      <div
        className={cn(
          "relative overflow-y-auto bg-white",
          TIPTAP_EDITOR_HEIGHT_CLASS[height]
        )}
      >
        {!readOnly && isEditorEmpty && (
          <div className="pointer-events-none absolute top-7 left-4 z-10 select-none text-fg-muted text-lg leading-7">
            {placeholder}
          </div>
        )}
        <EditorContent
          className={cn("bg-white p-4", TIPTAP_EDITOR_MIN_HEIGHT_CLASS[height])}
          editor={editor}
        />
      </div>

      {!readOnly && (
        <div className="border-border border-t bg-white p-3 text-fg-muted text-xs">
          <span>
            💡 Tip: Use the toolbar above to format your text. Links will open
            in new tabs automatically.
          </span>
        </div>
      )}
      {!!linkDialogOpen && (
        <UrlInputDialog
          onCancel={() => {
            setLinkDialogOpen(false);
            setLinkUrl("");
          }}
          onChange={setLinkUrl}
          onSubmit={handleLinkSubmit}
          placeholder="https://example.com"
          title="Enter URL"
          value={linkUrl}
        />
      )}

      {!!imageDialogOpen && (
        <UrlInputDialog
          onCancel={() => {
            setImageDialogOpen(false);
            setImageUrl("");
          }}
          onChange={setImageUrl}
          onSubmit={handleImageSubmit}
          placeholder="https://example.com/image.jpg"
          title="Enter image URL"
          value={imageUrl}
        />
      )}
    </div>
  );
};

export { TiptapEditor };

interface TiptapEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
  height?: TiptapEditorHeight;
  className?: string;
  readOnly?: boolean;
  compactSpacing?: boolean;
  compactJDPreview?: boolean;
}
