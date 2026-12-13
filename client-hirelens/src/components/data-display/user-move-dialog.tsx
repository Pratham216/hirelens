import { useState } from "react";
import { CompanyMoveDetails } from "@/components/data-display/company-move-details";
import { CheckboxField } from "@/components/primitives/checkbox-field";
import { FilterChipButton } from "@/components/primitives/filter-chip-button";
import { ModalShell } from "@/components/primitives/modal-shell";
import { OptionCardButton } from "@/components/primitives/option-card-button";
import { PrimaryButton } from "@/components/primitives/primary-button";
import { SecondaryButton } from "@/components/primitives/secondary-button";
import { TextField } from "@/components/primitives/text-field";
import type { AdminOrg, MovePreview } from "@/types/admin";

export function UserMoveDialog({
  open,
  userName,
  orgs,
  currentOrgId,
  targetOrgId,
  onTargetChange,
  preview,
  isPreviewing,
  moveJobs,
  onMoveJobsChange,
  isMoving,
  onConfirm,
  onClose,
}: {
  open: boolean;
  userName: string;
  orgs: AdminOrg[];
  currentOrgId: string | null;
  targetOrgId: string;
  onTargetChange: (orgId: string) => void;
  preview: MovePreview | null;
  isPreviewing: boolean;
  moveJobs: boolean;
  onMoveJobsChange: (value: boolean) => void;
  isMoving: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const [confirmed, setConfirmed] = useState(false);
  const [filter, setFilter] = useState("");
  const hasUnmappedCompany = Boolean(
    preview &&
      (preview.jobs.some((job) => !job.company) ||
        (preview.role === "client" && !preview.clientCompany))
  );
  const visibleOrgs = orgs.filter((org) => {
    if (org._id === currentOrgId) {
      return false;
    }
    const query = filter.trim().toLowerCase();
    if (!query) {
      return true;
    }
    return (
      (org.organization_name ?? "").toLowerCase().includes(query) ||
      (org.slug ?? "").toLowerCase().includes(query) ||
      org._id.toLowerCase().includes(query)
    );
  });

  return (
    <ModalShell
      description={`Move ${userName} to another organisation. Their jobs travel with them.`}
      footer={
        <div className="flex justify-end gap-2">
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton
            disabled={
              !preview ||
              isPreviewing ||
              isMoving ||
              !confirmed ||
              hasUnmappedCompany
            }
            onClick={onConfirm}
          >
            {isMoving ? "Moving..." : "Move now"}
          </PrimaryButton>
        </div>
      }
      onOpenChange={(value) => {
        if (!value) {
          setConfirmed(false);
          onClose();
        }
      }}
      open={open}
      title="Move user"
    >
      <div className="flex flex-col gap-3 text-sm">
        <TextField
          onChange={(event) => setFilter(event.target.value)}
          placeholder="Filter organisations..."
          value={filter}
          variant="search"
        />
        <div className="max-h-60 overflow-auto rounded border border-border">
          {visibleOrgs.length === 0 && (
            <p className="p-2 text-fg-muted text-sm">
              No organisations match. Clear the org search on the left if you
              filtered the list.
            </p>
          )}
          {visibleOrgs.map((org) => (
            <OptionCardButton
              key={org._id}
              layout="horizontal"
              onClick={() => {
                setConfirmed(false);
                onTargetChange(org._id);
              }}
              selected={targetOrgId === org._id}
              size="sm"
            >
              <span>
                <span className="block font-semibold">
                  {org.organization_name ?? "(unnamed)"}
                </span>
                <span className="block text-fg-muted text-xs">
                  {org.users} users · {org.jobs} jobs
                </span>
                <span className="block font-mono text-fg-muted text-xs">
                  {org._id}
                </span>
              </span>
            </OptionCardButton>
          ))}
        </div>
        <CheckboxField
          checked={moveJobs}
          label="Also move their jobs and applications"
          onCheckedChange={(value) => {
            setConfirmed(false);
            onMoveJobsChange(value);
          }}
        />
        {isPreviewing && (
          <p className="text-fg-muted text-sm">Loading preview...</p>
        )}
        {preview && (
          <div className="rounded border border-border p-2 text-xs">
            <p>
              <span className="font-semibold">{preview.name}</span> (
              {preview.email ?? "no email"}) moves from{" "}
              <span className="font-semibold">
                {preview.fromOrganisationName ?? "—"}
              </span>{" "}
              to{" "}
              <span className="font-semibold">
                {preview.toOrganisationName ?? "—"}
              </span>
              .
            </p>
            {preview.moveJobs ? (
              <p className="mt-1">
                {preview.jobsCount} jobs and {preview.applicationsCount}{" "}
                applications travel with them. Their chats stay with the old
                org; favourites and shortlists follow them.
              </p>
            ) : (
              <p className="mt-1">
                Jobs stay in {preview.fromOrganisationName ?? "the old org"}.
                Their chats stay with the old org; favourites and shortlists
                follow them.
              </p>
            )}
            <CompanyMoveDetails
              hasUnmappedCompany={hasUnmappedCompany}
              preview={preview}
            />
            <CheckboxField
              checked={confirmed}
              label="I understand what will travel"
              onCheckedChange={setConfirmed}
            />
          </div>
        )}
        {!(preview || isPreviewing) && targetOrgId && (
          <FilterChipButton active={false} onClick={() => setConfirmed(false)}>
            Preview outdated — change selection to refresh
          </FilterChipButton>
        )}
      </div>
    </ModalShell>
  );
}
