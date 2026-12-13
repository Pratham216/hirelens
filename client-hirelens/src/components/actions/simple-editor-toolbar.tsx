import type { Editor } from "@tiptap/react";
import type React from "react";
import { useDebounceCallback } from "usehooks-ts";
import { ToolbarButton } from "./toolbar-button";

export interface SimpleEditorToolbarProps {
  editor: Editor;

  onRequestUpdate: () => void;
}

const EDITOR_UPDATE_DEFER_MS = 0;

export const SimpleEditorToolbar: React.FC<SimpleEditorToolbarProps> = ({
  editor,
  onRequestUpdate,
}) => {
  const debouncedRequestUpdate = useDebounceCallback(
    onRequestUpdate,
    EDITOR_UPDATE_DEFER_MS
  );
  const runCommand = (run: () => void) => {
    run();

    debouncedRequestUpdate();
  };

  return (
    <div className="flex flex-wrap gap-2 border-border border-b bg-white p-3">
      <ToolbarButton
        isActive={editor.isActive("bold")}
        onClick={() =>
          runCommand(() => editor.chain().focus().toggleBold().run())
        }
        title="Bold"
      >
        <strong>B</strong>
      </ToolbarButton>

      <ToolbarButton
        isActive={editor.isActive("italic")}
        onClick={() =>
          runCommand(() => editor.chain().focus().toggleItalic().run())
        }
        title="Italic"
      >
        <em>I</em>
      </ToolbarButton>

      <ToolbarButton
        isActive={editor.isActive("underline")}
        onClick={() =>
          runCommand(() => editor.chain().focus().toggleUnderline().run())
        }
        title="Underline"
      >
        <u>U</u>
      </ToolbarButton>

      <ToolbarButton
        isActive={editor.isActive("bulletList")}
        onClick={() =>
          runCommand(() => editor.chain().focus().toggleBulletList().run())
        }
        title="Bullet List"
      >
        •
      </ToolbarButton>

      <ToolbarButton
        isActive={editor.isActive("orderedList")}
        onClick={() =>
          runCommand(() => editor.chain().focus().toggleOrderedList().run())
        }
        title="Ordered List"
      >
        1.
      </ToolbarButton>

      <ToolbarButton
        disabled={!editor.can().undo()}
        onClick={() => runCommand(() => editor.chain().focus().undo().run())}
        title="Undo"
      >
        ↩️
      </ToolbarButton>

      <ToolbarButton
        disabled={!editor.can().redo()}
        onClick={() => runCommand(() => editor.chain().focus().redo().run())}
        title="Redo"
      >
        ↪️
      </ToolbarButton>
    </div>
  );
};
