import { useState } from "react";
import { CheckboxField } from "@/components/primitives/checkbox-field";
import { ModalShell } from "@/components/primitives/modal-shell";
import { PrimaryButton } from "@/components/primitives/primary-button";
import { SecondaryButton } from "@/components/primitives/secondary-button";
import { TextField } from "@/components/primitives/text-field";
import { useCompanySlugChange } from "@/hooks/flow/use-company-slug-change";
import type { CompanySlugPlan } from "@/types/admin";

function CompanySlugPlanDetails({ plan }: { plan: CompanySlugPlan }) {
  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="font-semibold">Portal link</p>
        <p className="break-all font-mono text-xs">
          {plan.currentPortalPath ?? "—"} → {plan.newPortalPath ?? "—"}
        </p>
        <p className="text-fg-muted text-xs">
          Login emails do not use the company slug and stay the same. Old
          company links send signed-in clients to the new link.
        </p>
      </div>
      <div>
        <p className="font-semibold">Client logins ({plan.logins.length})</p>
        {plan.logins.length === 0 && (
          <p className="text-fg-muted text-xs">None.</p>
        )}
        {plan.logins.map((login) => (
          <div className="font-mono text-xs" key={login.userId}>
            {login.email}:{" "}
            {login.newPassword
              ? `default password becomes ${login.newPassword}`
              : "password unchanged"}
          </div>
        ))}
      </div>
      {plan.blockers.map((blocker) => (
        <p className="text-danger-600 text-xs" key={blocker}>
          {blocker}
        </p>
      ))}
    </div>
  );
}

export function OrgCompanySlugDialog({
  token,
  orgId,
  profileId,
  profileName,
  currentSlug,
  onClose,
}: {
  token: string | null;
  orgId: string;
  profileId: string;
  profileName: string;
  currentSlug: string;
  onClose: () => void;
}) {
  const slug = useCompanySlugChange({
    token,
    orgId,
    profileId,
    currentSlug,
    onDone: onClose,
  });
  const [confirmed, setConfirmed] = useState(false);
  const ready = Boolean(slug.plan && !slug.isPreviewing);

  return (
    <ModalShell
      description={`Current company slug: ${currentSlug || "none"}. Review every change before you confirm.`}
      footer={
        <div className="flex justify-end gap-2">
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton
            disabled={
              !(ready && slug.plan?.canApply && confirmed) || slug.isApplying
            }
            onClick={slug.confirm}
          >
            {slug.isApplying ? "Changing..." : "Change company slug"}
          </PrimaryButton>
        </div>
      }
      onOpenChange={(value) => {
        if (!value) {
          onClose();
        }
      }}
      open
      title={`Change ${profileName} slug`}
    >
      <div className="flex flex-col gap-3 text-sm">
        <TextField
          onChange={(event) => {
            setConfirmed(false);
            slug.setDraft(event.target.value);
          }}
          placeholder="company-slug"
          value={slug.draft}
          variant="compact"
        />
        {slug.draft.trim() && slug.isPreviewing && (
          <p className="text-fg-muted text-xs">Checking...</p>
        )}
        {ready && slug.plan && <CompanySlugPlanDetails plan={slug.plan} />}
        {ready && slug.plan?.canApply && (
          <CheckboxField
            checked={confirmed}
            label="I have reviewed these changes and will re-share the new client links and passwords"
            onCheckedChange={setConfirmed}
          />
        )}
      </div>
    </ModalShell>
  );
}
