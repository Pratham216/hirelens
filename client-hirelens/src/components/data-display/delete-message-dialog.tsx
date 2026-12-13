import { useEffect } from "react";
import { createPortal } from "react-dom";

/** WhatsApp-style "Delete message?" dialog. Rendered in a portal, no focus trap. */
export function DeleteMessageDialog({
  canDeleteForEveryone,
  busy,
  onDeleteForEveryone,
  onDeleteForMe,
  onCancel,
}: {
  canDeleteForEveryone: boolean;
  busy: boolean;
  onDeleteForEveryone: () => void;
  onDeleteForMe: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCancel();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  const action =
    "rounded-full border border-border px-5 py-2 font-medium text-sm transition-colors disabled:opacity-60";

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
      <button
        aria-label="Close"
        className="absolute inset-0 cursor-default"
        onClick={onCancel}
        type="button"
      />
      <div
        aria-labelledby="delete-message-title"
        aria-modal="true"
        className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
        role="dialog"
      >
        <h2 className="font-semibold text-fg text-lg" id="delete-message-title">
          Delete message?
        </h2>
        <p className="mt-1 text-fg-muted text-sm">
          {canDeleteForEveryone
            ? "Delete for everyone removes it for both of you."
            : "This removes it from your chat only."}
        </p>
        <div className="mt-6 flex flex-col items-end gap-2">
          {canDeleteForEveryone ? (
            <button
              className={`${action} border-transparent bg-danger-600 text-white hover:bg-danger-500`}
              disabled={busy}
              onClick={onDeleteForEveryone}
              type="button"
            >
              {busy ? "Deleting…" : "Delete for everyone"}
            </button>
          ) : null}
          <button
            className={`${action} text-danger-600 hover:bg-danger-500/10`}
            disabled={busy}
            onClick={onDeleteForMe}
            type="button"
          >
            Delete for me
          </button>
          <button
            className={`${action} text-fg hover:bg-surface-muted`}
            disabled={busy}
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
