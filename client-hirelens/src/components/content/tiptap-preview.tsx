import { cn } from "@hirelens/client-utils/cn";
import { EditorContent, useEditor } from "@tiptap/react";
import type React from "react";
import { useMemo } from "react";
import { createTiptapEditorExtensions } from "@/utils/format/tiptap-editor";
import "./tiptap-document.css";

type TiptapPreviewHeight = "auto" | "500px" | "30vh";

const TIPTAP_PREVIEW_HEIGHT_CLASS: Record<TiptapPreviewHeight, string> = {
  auto: "max-h-full",
  "500px": "h-125",
  "30vh": "h-30vh",
};

const TIPTAP_PREVIEW_MIN_HEIGHT_CLASS: Record<TiptapPreviewHeight, string> = {
  auto: "",
  "500px": "min-h-125",
  "30vh": "min-h-30vh",
};

export interface TiptapPreviewProps {
  content: string;
  height?: TiptapPreviewHeight;
  borderless?: boolean;
  compactSpacing?: boolean;
  compactJDPreview?: boolean;
  editorClassName?: string;
}

export const TiptapPreview: React.FC<TiptapPreviewProps> = ({
  content,
  height = "auto",
  borderless = false,
  compactSpacing = false,
  compactJDPreview = false,
  editorClassName,
}) => {
  const extensions = useMemo(() => createTiptapEditorExtensions(), []);
  const editor = useEditor({
    extensions,
    content: content || "",
    editable: false,
    editorProps: {
      attributes: {
        class: cn(
          "mx-auto focus:outline-none",
          editorClassName ??
            "space-y-2 text-sm leading-relaxed lg:text-base xl:text-lg"
        ),
      },
    },
    parseOptions: {
      preserveWhitespace: "full",
    },
  });

  if (!editor) {
    return null;
  }

  const variantClass =
    (compactJDPreview && "tiptap-compact-jd") ||
    (compactSpacing && "tiptap-compact-spacing") ||
    "";

  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-white shadow-sm",
        variantClass,
        borderless && "border-0"
      )}
    >
      <div
        className={cn(
          "relative overflow-y-auto bg-white",
          TIPTAP_PREVIEW_HEIGHT_CLASS[height]
        )}
      >
        <EditorContent
          className={cn(
            "bg-white p-4",
            TIPTAP_PREVIEW_MIN_HEIGHT_CLASS[height]
          )}
          editor={editor}
        />
      </div>
    </div>
  );
};
