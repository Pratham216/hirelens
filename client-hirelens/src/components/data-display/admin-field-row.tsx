import { useState } from "react";
import { LinkButton } from "@/components/primitives/link-button";
import { TextField } from "@/components/primitives/text-field";

export function AdminFieldRow({
  label,
  required,
  value,
  editing,
  isSaving,
  onEdit,
  onCancel,
  onSave,
}: {
  label: string;
  required: boolean;
  value: string;
  editing: boolean;
  isSaving: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: (next: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  return (
    <div className="grid grid-cols-label-value items-center gap-2">
      <span className="text-fg-muted text-xs">{label}</span>
      {editing ? (
        <div className="flex items-center gap-2">
          <TextField
            onChange={(event) => setDraft(event.target.value)}
            value={draft}
            variant="compact"
          />
          <LinkButton
            disabled={
              isSaving || draft === value || (required && !draft.trim())
            }
            onClick={() => onSave(draft)}
          >
            {isSaving ? "Saving..." : "Save"}
          </LinkButton>
          <LinkButton onClick={onCancel}>Cancel</LinkButton>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <span className="truncate">{value || "—"}</span>
          <LinkButton
            onClick={() => {
              setDraft(value);
              onEdit();
            }}
          >
            Edit
          </LinkButton>
        </div>
      )}
    </div>
  );
}
