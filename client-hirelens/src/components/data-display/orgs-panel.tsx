import { cn } from "@hirelens/client-utils/cn";
import { formatDate } from "@hirelens/shared-utils/date-utils";
import { useState } from "react";
import { LinkButton } from "@/components/primitives/link-button";
import { PrimaryButton } from "@/components/primitives/primary-button";
import { TextField } from "@/components/primitives/text-field";
import type { AdminOrg } from "@/types/admin";

export function OrgsPanel({
  orgs,
  isLoading,
  search,
  onSearchChange,
  selectedOrgId,
  onSelect,
  onCreate,
  isCreating,
  onShowDrift,
}: {
  orgs: AdminOrg[];
  isLoading: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  selectedOrgId: string | null;
  onSelect: (orgId: string) => void;
  onCreate: (name: string) => void;
  isCreating: boolean;
  onShowDrift: () => void;
}) {
  const [newName, setNewName] = useState("");

  return (
    <div className="w-full rounded-lg bg-white p-4 shadow md:w-1/2">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-semibold text-xl">Organisations</h2>
        <LinkButton onClick={onShowDrift}>Drift report</LinkButton>
      </div>
      <TextField
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search organisations..."
        value={search}
        variant="search"
      />
      <div className="mt-2 flex gap-2">
        <TextField
          onChange={(event) => setNewName(event.target.value)}
          placeholder="New organisation name"
          value={newName}
          variant="compact"
        />
        <PrimaryButton
          disabled={newName.trim().length === 0 || isCreating}
          onClick={() => {
            onCreate(newName.trim());
            setNewName("");
          }}
        >
          {isCreating ? "Creating..." : "Create"}
        </PrimaryButton>
      </div>
      <div className="mt-2 max-h-72vh overflow-auto text-sm">
        {!isLoading && orgs.length === 0 && (
          <p className="text-fg-muted text-sm">No organisations found.</p>
        )}
        {orgs.map((org) => (
          <div
            className={cn(
              "mb-2 w-full rounded border p-2 text-left",
              selectedOrgId === org._id ? "border-brand-500" : "border-border"
            )}
            key={org._id}
          >
            <LinkButton onClick={() => onSelect(org._id)}>
              <span className="font-semibold">
                {org.organization_name ?? "(unnamed)"}
              </span>
            </LinkButton>
            <div className="text-fg-muted text-xs">
              {org.slug ?? "no slug"} · {org.users} users · {org.jobs} jobs ·{" "}
              {org.applications} applications
            </div>
            <div className="text-fg-muted text-xs">
              Since {formatDate(org.createdAt)}
            </div>
            <div className="font-mono text-fg-muted text-xs">{org._id}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
