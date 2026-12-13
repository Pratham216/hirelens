import { useState } from "react";
import { CheckboxField } from "@/components/primitives/checkbox-field";
import { ModalShell } from "@/components/primitives/modal-shell";
import { PrimaryButton } from "@/components/primitives/primary-button";
import { SecondaryButton } from "@/components/primitives/secondary-button";
import { TextField } from "@/components/primitives/text-field";
import { useCompanyWebsiteChange } from "@/hooks/flow/use-company-website-change";
import type { CompanyWebsitePlan } from "@/types/admin";

function WebsitePlanDetails({ plan }: { plan: CompanyWebsitePlan }) {
  const rewritten = plan.logins.filter((login) => login.toEmail);
  const untouched = plan.logins.filter((login) => !login.toEmail);
  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="font-semibold">Login domain</p>
        <p className="font-mono text-xs">
          {plan.currentDomain} → {plan.newDomain || "—"}
        </p>
        <p className="text-fg-muted text-xs">
          Passwords and portal URLs do not depend on the domain and stay the
          same.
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

export function OrgCompanyWebsiteDialog({
  token,
  orgId,
  profileId,
  profileName,
  currentWebsite,
  onClose,
}: {
  token: string | null;
  orgId: string;
  profileId: string;
  profileName: string;
  currentWebsite: string | null;
  onClose: () => void;
}) {
  const website = useCompanyWebsiteChange({
    token,
    orgId,
    profileId,
    currentWebsite,
    onDone: onClose,
  });
  const [confirmed, setConfirmed] = useState(false);
  const ready = Boolean(website.plan && !website.isPreviewing);

  return (
    <ModalShell
      description={`Current website: ${currentWebsite ?? "none"}. Review every change before you confirm.`}
      footer={
        <div className="flex justify-end gap-2">
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton
            disabled={
              !(ready && website.plan?.canApply && confirmed) ||
              website.isApplying
            }
            onClick={website.confirm}
          >
            {website.isApplying ? "Changing..." : "Change website"}
          </PrimaryButton>
        </div>
      }
      onOpenChange={(value) => {
        if (!value) {
          onClose();
        }
      }}
      open
      title={`Change ${profileName} website`}
    >
      <div className="flex flex-col gap-3 text-sm">
        <TextField
          onChange={(event) => {
            setConfirmed(false);
            website.setDraft(event.target.value);
          }}
          placeholder="https://client.example"
          value={website.draft}
          variant="compact"
        />
        <CheckboxField
          checked={website.rewriteEmails}
          label="Rewrite client login emails on the old domain"
          onCheckedChange={(value) => {
            setConfirmed(false);
            website.setRewriteEmails(value);
          }}
        />
        {website.draft.trim() && website.isPreviewing && (
          <p className="text-fg-muted text-xs">Checking...</p>
        )}
        {ready && website.plan && <WebsitePlanDetails plan={website.plan} />}
        {ready && website.plan?.canApply && (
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
