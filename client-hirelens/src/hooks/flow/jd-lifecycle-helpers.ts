import { useEditor } from "@tiptap/react";
import { useMemo, useState } from "react";
import { useTiptapContentSync } from "@/hooks/form/use-tiptap-content-sync";
import {
  createTiptapEditorExtensions,
  generateTiptapEditorStyleContent,
} from "@/utils/format/tiptap-editor";

export interface UseTiptapEditorOptions {
  content: string;
  onChange: (content: string) => void;
  placeholder: string;
  readOnly: boolean;
  compactSpacing: boolean;
  compactJDPreview: boolean;
}

export function useTiptapEditor({
  content,
  onChange,
  placeholder,
  readOnly,
  compactSpacing,
  compactJDPreview,
}: UseTiptapEditorOptions) {
  const [isEditorEmpty, setIsEditorEmpty] = useState(!content?.trim());
  const extensions = useMemo(() => createTiptapEditorExtensions(), []);

  const editor = useEditor({
    extensions,
    content: content || "",
    editable: !readOnly,
    onUpdate: ({ editor: editorInstance }) => {
      setIsEditorEmpty(editorInstance.isEmpty);
      onChange(editorInstance.getHTML());
    },
    onCreate: ({ editor: editorInstance }) => {
      setIsEditorEmpty(editorInstance.isEmpty);
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none",
        placeholder,
      },
      handlePaste: (_view, _event, _slice) => {
        return false;
      },
      handleDrop: (_view, _event, _slice, _moved) => {
        return false;
      },
    },
    parseOptions: {
      preserveWhitespace: "full",
    },
  });

  useTiptapContentSync(editor, content);

  const styleContent = useMemo(
    () =>
      generateTiptapEditorStyleContent(
        content,
        compactJDPreview,
        compactSpacing
      ),
    [content, compactJDPreview, compactSpacing]
  );

  return {
    editor,
    isEditorEmpty,
    styleContent,
  };
}
