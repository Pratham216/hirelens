import { useState } from "react";
import { CheckboxField } from "@/components/primitives/checkbox-field";
import { ModalShell } from "@/components/primitives/modal-shell";
import { PrimaryButton } from "@/components/primitives/primary-button";
import { SecondaryButton } from "@/components/primitives/secondary-button";
import { TextField } from "@/components/primitives/text-field";
import { useOrgSlugChange } from "@/hooks/flow/use-org-slug-change";
import type { AdminOrgDetail, SlugChangePlan } from "@/types/admin";
import { isValidPortalSlug } from "@/utils/nav/slugs";

const portalUrl = (slug: string | null) =>
  slug ? `${window.location.origin}/client/${slug}/signin` : "—";

function SlugPlanDetails({ plan }: { plan: SlugChangePlan }) {
  const rewritten = plan.logins.filter((login) => login.toEmail);
  const untouched = plan.logins.filter((login) => !login.toEmail);
  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="font-semibold">Client portal sign-in URL</p>
        <p className="font-mono text-xs line-through">
          {portalUrl(plan.currentSlug)}
        </p>
        <p className="font-mono text-xs">{portalUrl(plan.newSlug)}</p>
        <p className="text-fg-muted text-xs">
          Old portal links keep working and redirect to the new slug.
        </p>
      </div>
      <div>
        <p className="font-semibold">
          Client logins changing ({rewritten.length})
        </p>
        {rewritten.length === 0 && (
          <p className="text-fg-muted text-xs">None.</p>
        )}
        {rewritten.map((login) => (
          <div className="font-mono text-xs" key={login.userId}>
            {login.fromEmail} → {login.toEmail}
            {login.conflict && " (taken)"}
            {login.newPassword
              ? ` · password → ${login.newPassword}`
              : " · password unchanged"}
          </div>
        ))}
      </div>
      {untouched.length > 0 && (
        <div>
          <p className="font-semibold">Client logins kept as is</p>
          {untouched.map((login) => (
            <div className="font-mono text-fg-muted text-xs" key={login.userId}>
              {login.fromEmail}
            </div>
          ))}
        </div>
      )}
      {plan.blockers.map((blocker) => (
        <p className="text-danger-600 text-xs" key={blocker}>
          {blocker}
        </p>
      ))}
    </div>
  );
}

export function OrgSlugDialog({
  token,
  org,
  open,
  onClose,
}: {
  token: string | null;
  org: AdminOrgDetail;
  open: boolean;
  onClose: () => void;
}) {
  const slug = useOrgSlugChange(token, org, onClose);
  const [confirmed, setConfirmed] = useState(false);
  const draft = slug.draft.trim().toLowerCase();
  const formatError =
    draft && !isValidPortalSlug(draft)
      ? "Use lowercase letters, numbers and single hyphens"
      : null;

  return (
    <ModalShell
      description={`Current slug: ${org.slug ?? "none"}. Review every change before you confirm.`}
      footer={
        <div className="flex justify-end gap-2">
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton
            disabled={
              !(slug.plan?.canApply && confirmed) ||
              slug.isPreviewing ||
              slug.isApplying
            }
            onClick={slug.confirm}
          >
            {slug.isApplying ? "Changing..." : "Change slug"}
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
      title="Change organisation slug"
    >
      <div className="flex flex-col gap-3 text-sm">
        <TextField
          onChange={(event) => {
            setConfirmed(false);
            slug.setDraft(event.target.value);
          }}
          placeholder="new-slug"
          value={slug.draft}
          variant="compact"
        />
        {formatError && (
          <p className="text-danger-600 text-xs">{formatError}</p>
        )}
        <CheckboxField
          checked={slug.rewriteEmails}
          label="Rewrite client login emails that start with the old slug"
          onCheckedChange={(value) => {
            setConfirmed(false);
            slug.setRewriteEmails(value);
          }}
        />
        {draft && slug.isPreviewing && (
          <p className="text-fg-muted text-xs">Checking...</p>
        )}
        {slug.plan && !slug.isPreviewing && (
          <SlugPlanDetails plan={slug.plan} />
        )}
        {slug.plan?.canApply && !slug.isPreviewing && (
          <CheckboxField
            checked={confirmed}
            label="I have reviewed these changes and will re-share the new client logins"
            onCheckedChange={setConfirmed}
          />
        )}
      </div>
    </ModalShell>
  );
}
