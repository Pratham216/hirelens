import { useState } from "react";
import { AdminFieldRow } from "@/components/data-display/admin-field-row";
import { OrgSlugDialog } from "@/components/data-display/org-slug-dialog";
import { LinkButton } from "@/components/primitives/link-button";
import type { AdminOrgDetail } from "@/types/admin";

const EDITABLE_FIELDS = [
  { key: "organization_name", label: "Name" },
  { key: "website", label: "Website" },
  { key: "linkedIn", label: "LinkedIn" },
  { key: "industry", label: "Industry" },
  { key: "companySize", label: "Company size" },
  { key: "headquarters", label: "Headquarters" },
  { key: "description", label: "Description" },
] as const;

type EditableKey = (typeof EDITABLE_FIELDS)[number]["key"];

function fieldValue(org: AdminOrgDetail, key: EditableKey): string {
  const value = (org as unknown as Record<string, unknown>)[key];
  return typeof value === "string" ? value : "";
}

export function OrgFieldsEditor({
  org,
  token,
  isSaving,
  onSave,
}: {
  org: AdminOrgDetail;
  token: string | null;
  isSaving: boolean;
  onSave: (body: Record<string, unknown>) => Promise<unknown> | undefined;
}) {
  const [editing, setEditing] = useState<EditableKey | null>(null);
  const [slugOpen, setSlugOpen] = useState(false);

  return (
    <div className="flex flex-col gap-1.5 text-sm">
      {EDITABLE_FIELDS.map((field) => (
        <AdminFieldRow
          editing={editing === field.key}
          isSaving={isSaving}
          key={`${org._id}-${field.key}`}
          label={field.label}
          onCancel={() => setEditing(null)}
          onEdit={() => setEditing(field.key)}
          onSave={async (next) => {
            const trimmed = next.trim();
            await onSave({
              [field.key]:
                trimmed || field.key === "organization_name" ? trimmed : null,
            });
            setEditing(null);
          }}
          required={field.key === "organization_name"}
          value={fieldValue(org, field.key)}
        />
      ))}
      <div className="grid grid-cols-label-value items-center gap-2">
        <span className="text-fg-muted text-xs">Slug</span>
        <div className="flex items-center gap-2">
          <span className="font-mono">{org.slug ?? "—"}</span>
          <LinkButton onClick={() => setSlugOpen(true)}>Change slug</LinkButton>
        </div>
      </div>
      {(org.previousSlugs ?? []).length > 0 && (
        <div className="text-fg-muted text-xs">
          Old slugs that redirect here: {org.previousSlugs?.join(", ")}
        </div>
      )}
      {slugOpen && (
        <OrgSlugDialog
          onClose={() => setSlugOpen(false)}
          open={slugOpen}
          org={org}
          token={token}
        />
      )}
    </div>
  );
}
