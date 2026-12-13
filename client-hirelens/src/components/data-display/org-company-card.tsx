import { type ReactNode, useState } from "react";
import { OrgCompanyFields } from "@/components/data-display/org-company-fields";
import { OrgCompanySlugDialog } from "@/components/data-display/org-company-slug-dialog";
import { OrgCompanyWebsiteDialog } from "@/components/data-display/org-company-website-dialog";
import { LinkButton } from "@/components/primitives/link-button";
import {
  type AdminCompanyProfile,
  companyPortalSummary,
} from "@/utils/format/company-portal";

function SummaryRow({
  label,
  value,
  action,
}: {
  label: string;
  value: string | null;
  action?: ReactNode;
}) {
  return (
    <div className="grid grid-cols-label-value items-center gap-2">
      <span className="text-fg-muted text-xs">{label}</span>
      <div className="flex items-center gap-2">
        <span className="break-all font-mono text-xs">{value || "—"}</span>
        {action}
      </div>
    </div>
  );
}

export function OrgCompanyCard({
  token,
  orgId,
  orgSlug,
  profile,
  jobs,
  clients,
}: {
  token: string | null;
  orgId: string;
  orgSlug: string | null;
  profile: AdminCompanyProfile;
  jobs: string;
  clients: string;
}) {
  const [dialog, setDialog] = useState<"slug" | "website" | null>(null);
  const [open, setOpen] = useState(false);
  const summary = companyPortalSummary(orgSlug, profile);
  return (
    <div className="mb-3 flex flex-col gap-1.5 border-b pb-3 text-sm">
      <div className="flex items-center gap-2">
        <h4 className="font-semibold">{profile.name}</h4>
        {profile.id && (
          <LinkButton onClick={() => setOpen(!open)}>
            {open ? "Hide details" : "Edit details"}
          </LinkButton>
        )}
      </div>
      <SummaryRow label="ID" value={profile.id || "Not assigned"} />
      <SummaryRow
        action={
          profile.id && (
            <LinkButton onClick={() => setDialog("slug")}>
              Change slug
            </LinkButton>
          )
        }
        label="Company slug"
        value={`${summary.companySlug}${summary.slugSource === "name" ? " (from name)" : ""}`}
      />
      <SummaryRow
        action={
          profile.id && (
            <LinkButton onClick={() => setDialog("website")}>
              Change website
            </LinkButton>
          )
        }
        label="Website"
        value={profile.website}
      />
      <SummaryRow label="Login email" value={summary.loginEmail} />
      <SummaryRow label="Default password" value={summary.defaultPassword} />
      <SummaryRow label="Portal link" value={summary.portalPath} />
      <SummaryRow label="Jobs" value={jobs} />
      <SummaryRow label="Clients" value={clients} />
      {open && (
        <OrgCompanyFields orgId={orgId} profile={profile} token={token} />
      )}
      {dialog === "slug" && (
        <OrgCompanySlugDialog
          currentSlug={summary.companySlug}
          onClose={() => setDialog(null)}
          orgId={orgId}
          profileId={profile.id}
          profileName={profile.name}
          token={token}
        />
      )}
      {dialog === "website" && (
        <OrgCompanyWebsiteDialog
          currentWebsite={profile.website}
          onClose={() => setDialog(null)}
          orgId={orgId}
          profileId={profile.id}
          profileName={profile.name}
          token={token}
        />
      )}
    </div>
  );
}
