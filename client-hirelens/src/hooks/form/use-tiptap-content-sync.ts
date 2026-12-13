import type { Editor } from "@tiptap/react";
import { useEffect } from "react";

export function useTiptapContentSync(
  editor: Editor | null,
  content: string
): void {
  useEffect(() => {
    if (!editor || editor.isDestroyed) {
      return;
    }
    const next = content || "";
    if (next !== editor.getHTML()) {
      editor.commands.setContent(next, { emitUpdate: false });
    }
  }, [content, editor]);
}
