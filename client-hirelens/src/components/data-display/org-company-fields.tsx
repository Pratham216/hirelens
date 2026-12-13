import { useState } from "react";
import { AdminFieldRow } from "@/components/data-display/admin-field-row";
import { useCompanyDetailsSave } from "@/hooks/flow/use-company-details-save";
import {
  type AdminCompanyProfile,
  COMPANY_DETAIL_FIELDS,
  type CompanyDetailKey,
  companyDetailPatch,
} from "@/utils/format/company-portal";

export function OrgCompanyFields({
  token,
  orgId,
  profile,
}: {
  token: string | null;
  orgId: string;
  profile: AdminCompanyProfile;
}) {
  const [editing, setEditing] = useState<CompanyDetailKey | null>(null);
  const details = useCompanyDetailsSave({
    token,
    orgId,
    profileId: profile.id,
    currentName: profile.values.organization_name,
  });
  return (
    <div className="flex flex-col gap-1.5">
      {COMPANY_DETAIL_FIELDS.map((field) => (
        <AdminFieldRow
          editing={editing === field.key}
          isSaving={details.isSaving}
          key={`${profile.id}-${field.key}`}
          label={field.label}
          onCancel={() => setEditing(null)}
          onEdit={() => setEditing(field.key)}
          onSave={async (next) => {
            if (await details.saveField(companyDetailPatch(field.key, next))) {
              setEditing(null);
            }
          }}
          required={field.key === "organization_name"}
          value={profile.values[field.key]}
        />
      ))}
    </div>
  );
}
