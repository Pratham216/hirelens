import { ModalShell } from "@/components/primitives/modal-shell";
import { PrimaryButton } from "@/components/primitives/primary-button";
import { SecondaryButton } from "@/components/primitives/secondary-button";
import type { AdminOrgDetail } from "@/types/admin";

export function OrgDeleteDialog({
  org,
  isDeleting,
  onDelete,
  showDelete,
  setShowDelete,
}: {
  org: AdminOrgDetail;
  isDeleting: boolean;
  onDelete: () => void;
  showDelete: boolean;
  setShowDelete: (open: boolean) => void;
}) {
  return (
    <ModalShell
      footer={
        <div className="flex gap-2">
          <SecondaryButton onClick={() => setShowDelete(false)}>
            Cancel
          </SecondaryButton>
          <PrimaryButton
            disabled={
              isDeleting ||
              Object.values(org.dependencies || {}).some(
                (count) => count > 0
              ) ||
              !org.dependencies
            }
            onClick={() => {
              setShowDelete(false);
              onDelete();
            }}
          >
            Delete organisation
          </PrimaryButton>
        </div>
      }
      onOpenChange={setShowDelete}
      open={showDelete}
      title="Delete organisation"
    >
      <p>
        Deleting {org.organization_name} also deletes these embedded company
        profiles:
      </p>
      <ul>
        {(org.organizationProfiles || []).map((profile, index) => (
          <li key={String(profile.profileId || index)}>
            {String(profile.organization_name || "Unnamed profile")}
          </li>
        ))}
      </ul>
      {org.dependencies && (
        <p>
          Linked records:{" "}
          {Object.entries(org.dependencies)
            .map(([name, count]) => `${name}: ${count}`)
            .join(", ")}
          .
        </p>
      )}
      {org.dependencies &&
        Object.values(org.dependencies).some((count) => count > 0) && (
          <p>
            Remove or move all linked records before deleting this organisation.
          </p>
        )}
    </ModalShell>
  );
}
