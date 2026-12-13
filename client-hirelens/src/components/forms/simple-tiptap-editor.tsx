import { cn } from "@hirelens/client-utils/cn";
import { Underline } from "@tiptap/extension-underline";
import { EditorContent, useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import type React from "react";
import { useCallback, useState } from "react";
import { useTiptapContentSync } from "@/hooks/form/use-tiptap-content-sync";
import { SimpleEditorToolbar } from "../actions/simple-editor-toolbar";
import "../content/tiptap-document.css";

export type SimpleTiptapEditorHeight = "auto" | "400px";

const SIMPLE_TIPTAP_HEIGHT_CLASS: Record<SimpleTiptapEditorHeight, string> = {
  auto: "overflow-y-visible",
  "400px": "h-100 overflow-y-auto",
};

const SIMPLE_TIPTAP_MIN_HEIGHT_CLASS: Record<SimpleTiptapEditorHeight, string> =
  {
    auto: "min-h-50",
    "400px": "min-h-100",
  };

export interface SimpleTiptapEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
  height?: SimpleTiptapEditorHeight;
  borderless?: boolean;
  readOnly?: boolean;
}

export const SimpleTiptapEditor: React.FC<SimpleTiptapEditorProps> = ({
  content,
  onChange,
  placeholder = "Start writing...",
  height = "400px",
  borderless = false,
  readOnly = false,
}) => {
  const [updateTrigger, setUpdateTrigger] = useState(0);

  const handleRequestUpdate = useCallback(() => {
    setUpdateTrigger((prev) => prev + 1);
  }, []);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        link: false,
        underline: false,

        heading: {
          levels: [2, 3],
        },
        blockquote: false,
        code: false,
        codeBlock: false,
        strike: false,
        horizontalRule: false,
      }),
      Underline,
    ],
    content: content || `<p>${placeholder}</p>`,
    editable: !readOnly,
    onUpdate: ({ editor: editorInstance }) => {
      const html = editorInstance.getHTML();
      onChange(html);

      handleRequestUpdate();
    },
    onSelectionUpdate: () => {
      handleRequestUpdate();
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none",
        placeholder,
      },
    },
    parseOptions: {
      preserveWhitespace: "full",
    },
  });

  useTiptapContentSync(editor, content);

  if (!editor) {
    return null;
  }

  return (
    <div
      className={cn(
        "tiptap-simple rounded-lg border border-border bg-white shadow-sm",
        borderless && "border-0"
      )}
      data-update-trigger={updateTrigger}
    >
      {!readOnly && (
        <SimpleEditorToolbar
          editor={editor}
          onRequestUpdate={handleRequestUpdate}
        />
      )}

      <div className={cn("bg-white", SIMPLE_TIPTAP_HEIGHT_CLASS[height])}>
        <EditorContent
          className={cn("bg-white p-4", SIMPLE_TIPTAP_MIN_HEIGHT_CLASS[height])}
          editor={editor}
        />
      </div>
    </div>
  );
};
